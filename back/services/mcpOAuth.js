const crypto = require('crypto')
const { Op } = require('sequelize')
const {
  McpOAuthClient,
  McpOAuthAuthorization,
  McpOAuthAuthorizationCode,
  McpOAuthToken,
  McpPendingOperation,
  sequelize
} = require('../models')
const { buildErrorResponse } = require('../helpers/mcpMessages')

const TOKEN_TTL_MS = 60 * 60 * 1000
const CODE_TTL_MS = 10 * 60 * 1000

function hashToken (token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function generateOpaqueToken () {
  return crypto.randomBytes(32).toString('base64url')
}

function verifyPkce (codeVerifier, codeChallenge) {
  if (!codeVerifier || !codeChallenge) return false
  const digest = crypto.createHash('sha256').update(codeVerifier).digest('base64url')
  return digest === codeChallenge
}

function isLoopbackUrl (url) {
  return url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
}

function loopbackAllowsPortChange (registeredUri, requested) {
  let registered
  try {
    registered = new URL(registeredUri)
  } catch {
    return false
  }
  if (!isLoopbackUrl(registered) || !isLoopbackUrl(requested)) return false
  return registered.hostname === requested.hostname &&
    registered.pathname === requested.pathname &&
    registered.search === requested.search
}

function assertRedirectAllowed (client, redirectUri) {
  let requested
  try {
    requested = new URL(redirectUri)
  } catch {
    throw createHttpError('La dirección de retorno no está autorizada para este cliente.', 400, 'INVALID_REDIRECT')
  }
  if (requested.protocol !== 'https:' && !isLoopbackUrl(requested)) {
    throw createHttpError('La dirección de retorno no está autorizada para este cliente.', 400, 'INVALID_REDIRECT')
  }

  const registered = Array.isArray(client.redirectUris) ? client.redirectUris : []
  if (registered.includes(redirectUri)) return
  if (registered.some((uri) => loopbackAllowsPortChange(uri, requested))) return
  if (registered.length === 0 && isLoopbackUrl(requested)) return
  throw createHttpError('La dirección de retorno no está autorizada para este cliente.', 400, 'INVALID_REDIRECT')
}

function createHttpError (message, statusCode = 400, code = 'INVALID_REQUEST') {
  const error = new Error(message)
  error.statusCode = statusCode
  error.code = code
  return error
}

async function getRegisteredClient (clientId) {
  return McpOAuthClient.findOne({
    where: { clientId, status: true }
  })
}

async function createAuthorizationCode ({
  idUser,
  clientId,
  codeChallenge,
  redirectUri
}) {
  const client = await getRegisteredClient(clientId)
  if (!client) {
    throw createHttpError('El cliente OAuth no está registrado.', 400, 'CLIENT_NOT_FOUND')
  }
  assertRedirectAllowed(client, redirectUri)

  const authorization = await McpOAuthAuthorization.create({
    idUser,
    clientId,
    clientLabel: client.label,
    scopes: ['mcp:tools'],
    status: 'active'
  })

  const code = generateOpaqueToken()
  await McpOAuthAuthorizationCode.create({
    codeHash: hashToken(code),
    authorizationId: authorization.id,
    clientId,
    redirectUri,
    codeChallenge,
    expiresAt: new Date(Date.now() + CODE_TTL_MS)
  })

  return { code, authorization }
}

async function exchangeCodeForTokens ({ code, codeVerifier, clientId, redirectUri }) {
  if (!code || !codeVerifier || !clientId || !redirectUri) {
    throw createHttpError('El código de autorización o el verifier PKCE no son válidos.', 400, 'INVALID_PKCE')
  }
  const codeHash = hashToken(code)
  const consumedAt = new Date()
  const updated = await McpOAuthAuthorizationCode.update(
    { usedAt: consumedAt },
    {
      where: {
        codeHash,
        usedAt: null,
        clientId,
        redirectUri,
        expiresAt: { [Op.gt]: consumedAt }
      }
    }
  )
  const affected = Array.isArray(updated) ? updated[0] : updated
  if (!affected) {
    throw createHttpError('El código de autorización o el verifier PKCE no son válidos.', 400, 'INVALID_PKCE')
  }
  const entry = await McpOAuthAuthorizationCode.findOne({ where: { codeHash } })
  if (!entry || !verifyPkce(codeVerifier, entry.codeChallenge)) {
    throw createHttpError('El código de autorización o el verifier PKCE no son válidos.', 400, 'INVALID_PKCE')
  }

  const authorization = await McpOAuthAuthorization.findOne({
    where: { id: entry.authorizationId, status: 'active' }
  })
  if (!authorization) {
    throw createHttpError('El código de autorización o el verifier PKCE no son válidos.', 400, 'INVALID_PKCE')
  }

  const accessToken = generateOpaqueToken()
  const refreshToken = generateOpaqueToken()
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS)

  await McpOAuthToken.create({
    idUser: authorization.idUser,
    authorizationId: authorization.id,
    accessTokenHash: hashToken(accessToken),
    refreshTokenHash: hashToken(refreshToken),
    expiresAt
  })

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: 'Bearer',
    expires_in: TOKEN_TTL_MS / 1000
  }
}

async function validateAccessToken (accessToken) {
  if (!accessToken) return null

  const tokenRecord = await McpOAuthToken.findOne({
    where: {
      accessTokenHash: hashToken(accessToken),
      revokedAt: null,
      expiresAt: { [Op.gt]: new Date() }
    },
    include: [{
      model: McpOAuthAuthorization,
      where: { status: 'active' },
      required: true
    }]
  })

  if (!tokenRecord) return null

  return {
    idUser: tokenRecord.idUser,
    authorizationId: tokenRecord.authorizationId,
    tokenId: tokenRecord.id
  }
}

async function invalidateUserPendingOperations (idUser, transaction) {
  await McpPendingOperation.update(
    { status: 'cancelled' },
    {
      where: { idUser, status: 'pending' },
      transaction
    }
  )
}

async function revokeAuthorization (idUser, authorizationId) {
  return sequelize.transaction(async (transaction) => {
    const authorization = await McpOAuthAuthorization.findOne({
      where: { id: authorizationId, idUser },
      transaction
    })
    if (!authorization) {
      throw createHttpError('Conexión no encontrada.', 404, 'NOT_FOUND')
    }

    await authorization.update({
      status: 'revoked',
      revokedAt: new Date()
    }, { transaction })

    await McpOAuthToken.update(
      { revokedAt: new Date() },
      {
        where: { authorizationId, revokedAt: null },
        transaction
      }
    )

    await invalidateUserPendingOperations(idUser, transaction)

    return { message: 'Conexión revocada correctamente.' }
  })
}

async function listAuthorizations (idUser) {
  const authorizations = await McpOAuthAuthorization.findAll({
    where: { idUser, status: 'active' },
    order: [['createdAt', 'DESC']],
    attributes: ['id', 'clientId', 'clientLabel', 'createdAt', 'status']
  })
  return authorizations
}

async function refreshAccessToken ({ refreshToken, clientId }) {
  if (!refreshToken || !clientId) {
    throw createHttpError('El refresh token no es válido.', 400, 'INVALID_GRANT')
  }

  const refreshHash = hashToken(refreshToken)
  const tokenRecord = await McpOAuthToken.findOne({
    where: { refreshTokenHash: refreshHash, revokedAt: null },
    include: [{
      model: McpOAuthAuthorization,
      where: { status: 'active', clientId },
      required: true
    }]
  })
  if (!tokenRecord) {
    const reused = await McpOAuthToken.findOne({
      where: { refreshTokenHash: refreshHash, revokedAt: { [Op.ne]: null } }
    })
    if (reused) {
      await McpOAuthAuthorization.update({ status: 'revoked' }, { where: { id: reused.authorizationId } })
    }
    throw createHttpError('El refresh token no es válido.', 400, 'INVALID_GRANT')
  }
  const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000
  if (tokenRecord.createdAt && Date.now() - new Date(tokenRecord.createdAt).getTime() > REFRESH_TTL_MS) {
    throw createHttpError('El refresh token no es válido.', 400, 'INVALID_GRANT')
  }

  await tokenRecord.update({ revokedAt: new Date() })

  const accessToken = generateOpaqueToken()
  const nextRefresh = generateOpaqueToken()
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS)
  await McpOAuthToken.create({
    idUser: tokenRecord.idUser,
    authorizationId: tokenRecord.authorizationId,
    accessTokenHash: hashToken(accessToken),
    refreshTokenHash: hashToken(nextRefresh),
    expiresAt
  })

  return {
    access_token: accessToken,
    refresh_token: nextRefresh,
    token_type: 'Bearer',
    expires_in: TOKEN_TTL_MS / 1000
  }
}

async function registerOAuthClient ({ clientName, redirectUris }) {
  const name = String(clientName || '').trim()
  if (!name || !Array.isArray(redirectUris) || redirectUris.length === 0) {
    throw createHttpError('Indicá el nombre del cliente y al menos una dirección de retorno.', 400, 'INVALID_CLIENT_METADATA')
  }

  redirectUris.forEach((uri) => {
    let url
    try {
      url = new URL(uri)
    } catch {
      throw createHttpError('La dirección de retorno tiene que ser https o un loopback.', 400, 'INVALID_REDIRECT')
    }
    if (url.protocol !== 'https:' && !isLoopbackUrl(url)) {
      throw createHttpError('La dirección de retorno tiene que ser https o un loopback.', 400, 'INVALID_REDIRECT')
    }
  })

  const client = await McpOAuthClient.create({
    clientId: crypto.randomUUID(),
    label: name.slice(0, 128),
    status: true,
    redirectUris
  })

  return {
    client_id: client.clientId,
    client_name: client.label,
    redirect_uris: redirectUris
  }
}

module.exports = {
  hashToken,
  verifyPkce,
  assertRedirectAllowed,
  createAuthorizationCode,
  exchangeCodeForTokens,
  refreshAccessToken,
  registerOAuthClient,
  validateAccessToken,
  revokeAuthorization,
  listAuthorizations,
  invalidateUserPendingOperations,
  buildErrorResponse
}
