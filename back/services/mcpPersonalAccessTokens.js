const crypto = require('crypto')
const { McpPersonalAccessToken } = require('../models')
const { hashToken } = require('./mcpOAuth')

const MAX_ACTIVE_PATS = 5
const MAX_LABEL_LENGTH = 64
const PAT_PREFIX = 'ft_pat_'

function generatePatSecret () {
  return `${PAT_PREFIX}${crypto.randomBytes(32).toString('base64url')}`
}

function createHttpError (message, statusCode = 400) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

async function countActiveTokens (idUser) {
  return McpPersonalAccessToken.count({
    where: { idUser, revokedAt: null }
  })
}

async function createPersonalAccessToken (idUser, label) {
  const trimmedLabel = label?.trim()
  if (!trimmedLabel) {
    throw createHttpError('La etiqueta es obligatoria.', 400)
  }
  if (trimmedLabel.length > MAX_LABEL_LENGTH) {
    throw createHttpError(`La etiqueta no puede superar ${MAX_LABEL_LENGTH} caracteres.`, 400)
  }

  const activeCount = await countActiveTokens(idUser)
  if (activeCount >= MAX_ACTIVE_PATS) {
    throw createHttpError(
      `Ya tenés ${MAX_ACTIVE_PATS} tokens activos. Revocá uno antes de crear otro.`,
      409
    )
  }

  const token = generatePatSecret()
  const tokenPrefix = token.slice(0, 16)
  const record = await McpPersonalAccessToken.create({
    idUser,
    label: trimmedLabel,
    tokenHash: hashToken(token),
    tokenPrefix
  })

  return {
    id: record.id,
    label: record.label,
    tokenPrefix: record.tokenPrefix,
    createdAt: record.createdAt,
    token
  }
}

async function listPersonalAccessTokens (idUser) {
  const tokens = await McpPersonalAccessToken.findAll({
    where: { idUser, revokedAt: null },
    order: [['createdAt', 'DESC']],
    attributes: ['id', 'label', 'tokenPrefix', 'createdAt', 'revokedAt']
  })
  return tokens
}

async function revokePersonalAccessToken (idUser, tokenId) {
  const record = await McpPersonalAccessToken.findOne({
    where: { id: tokenId, idUser, revokedAt: null }
  })
  if (!record) {
    throw createHttpError('No encontramos el token indicado.', 404)
  }
  await record.update({ revokedAt: new Date() })
  return { message: 'Token revocado correctamente.' }
}

async function validatePersonalAccessToken (token) {
  if (!token || !token.startsWith(PAT_PREFIX)) {
    return null
  }

  const record = await McpPersonalAccessToken.findOne({
    where: {
      tokenHash: hashToken(token),
      revokedAt: null
    }
  })

  if (!record) {
    return null
  }

  return {
    idUser: record.idUser,
    tokenId: record.id,
    authType: 'pat'
  }
}

module.exports = {
  MAX_ACTIVE_PATS,
  MAX_LABEL_LENGTH,
  createPersonalAccessToken,
  listPersonalAccessTokens,
  revokePersonalAccessToken,
  validatePersonalAccessToken
}
