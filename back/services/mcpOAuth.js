const crypto = require('crypto')
const { Op } = require('sequelize')
const {
  McpOAuthClient,
  McpOAuthAuthorization,
  McpOAuthToken,
  McpPendingOperation,
  sequelize
} = require('../models')
const { buildErrorResponse } = require('../helpers/mcpMessages')

const TOKEN_TTL_MS = 60 * 60 * 1000
const CODE_TTL_MS = 10 * 60 * 1000

const pendingCodes = new Map()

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

  const authorization = await McpOAuthAuthorization.create({
    idUser,
    clientId,
    clientLabel: client.label,
    scopes: ['mcp:tools'],
    status: 'active'
  })

  const code = generateOpaqueToken()
  pendingCodes.set(code, {
    authorizationId: authorization.id,
    idUser,
    clientId,
    codeChallenge,
    redirectUri,
    expiresAt: Date.now() + CODE_TTL_MS
  })

  return { code, authorization }
}

async function exchangeCodeForTokens ({ code, codeVerifier, clientId }) {
  const entry = pendingCodes.get(code)
  if (!entry || entry.expiresAt < Date.now()) {
    pendingCodes.delete(code)
    throw createHttpError('El código de autorización o el verifier PKCE no son válidos.', 400, 'INVALID_PKCE')
  }
  if (entry.clientId !== clientId) {
    throw createHttpError('El cliente OAuth no es válido.', 400, 'INVALID_CLIENT')
  }
  if (!verifyPkce(codeVerifier, entry.codeChallenge)) {
    throw createHttpError('El código de autorización o el verifier PKCE no son válidos.', 400, 'INVALID_PKCE')
  }

  pendingCodes.delete(code)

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

async function createWebAuthorization ({ idUser, clientId }) {
  const client = await getRegisteredClient(clientId)
  if (!client) {
    throw createHttpError('El cliente OAuth no está registrado.', 400, 'CLIENT_NOT_FOUND')
  }

  return McpOAuthAuthorization.create({
    idUser,
    clientId,
    clientLabel: client.label,
    scopes: ['mcp:tools'],
    status: 'active'
  })
}

module.exports = {
  hashToken,
  verifyPkce,
  createAuthorizationCode,
  exchangeCodeForTokens,
  validateAccessToken,
  revokeAuthorization,
  listAuthorizations,
  createWebAuthorization,
  invalidateUserPendingOperations,
  buildErrorResponse
}
