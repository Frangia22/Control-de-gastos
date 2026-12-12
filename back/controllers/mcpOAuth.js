const {
  assertRedirectAllowed,
  createAuthorizationCode,
  exchangeCodeForTokens,
  refreshAccessToken,
  registerOAuthClient,
  revokeAuthorization,
  listAuthorizations
} = require('../services/mcpOAuth')
const { getMcpMessage } = require('../helpers/mcpMessages')
const { describeError } = require('../helpers/publicError')

function getFrontBaseUrl () {
  const cors = process.env.CORS || 'http://localhost:5173'
  return cors.split(/\s+/).find(Boolean) || 'http://localhost:5173'
}

function buildSuccessRedirect (clientId, status) {
  const url = new URL(`${getFrontBaseUrl()}/ai-connections/success`)
  url.searchParams.set('client', clientId)
  url.searchParams.set('status', status)
  return url.toString()
}

const CONSENT_QUERY_KEYS = ['client_id', 'redirect_uri', 'code_challenge', 'state', 'response_type']

function consentPath (query) {
  const params = new URLSearchParams()
  CONSENT_QUERY_KEYS.forEach((key) => {
    if (query[key]) params.set(key, query[key])
  })
  return `/ai-connections/consent?${params.toString()}`
}

const authorize = async (req, res) => {
  try {
    if (req.query.source === 'web') {
      return res.status(400).json({
        error: 'WEB_OAUTH_REMOVED',
        message: 'La conexión desde esta pantalla ya no autoriza al cliente. Usá el token personal o iniciá la conexión desde el asistente.'
      })
    }

    const next = encodeURIComponent(consentPath(req.query))
    if (!req.user?.idUser) {
      return res.redirect(`${getFrontBaseUrl()}/sign-in?next=${next}`)
    }
    return res.redirect(`${getFrontBaseUrl()}${consentPath(req.query)}`)
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      error: error.code || 'INVALID_REQUEST',
      message: error.message
    })
  }
}

const decide = async (req, res) => {
  try {
    const {
      clientId,
      redirectUri,
      codeChallenge,
      state,
      approved
    } = req.body || {}

    const { McpOAuthClient } = require('../models')
    const client = await McpOAuthClient.findOne({ where: { clientId, status: true } })
    if (!client) {
      return res.status(400).json({
        error: 'CLIENT_NOT_FOUND',
        message: getMcpMessage('CLIENT_NOT_FOUND')
      })
    }
    assertRedirectAllowed(client, redirectUri)

    if (approved === true && !codeChallenge) {
      return res.status(400).json({
        error: 'INVALID_REQUEST',
        message: 'Falta el code challenge PKCE.'
      })
    }

    if (approved !== true) {
      const redirect = new URL(redirectUri)
      redirect.searchParams.set('error', 'access_denied')
      redirect.searchParams.set('error_description', getMcpMessage('OAUTH_DENIED'))
      if (state) redirect.searchParams.set('state', state)
      return res.json({ redirect: redirect.toString() })
    }

    const { code } = await createAuthorizationCode({
      idUser: req.user.idUser,
      clientId,
      codeChallenge,
      redirectUri
    })
    const redirect = new URL(redirectUri)
    redirect.searchParams.set('code', code)
    if (state) redirect.searchParams.set('state', state)
    return res.json({ redirect: redirect.toString() })
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      error: error.code || 'INVALID_REQUEST',
      message: error.message
    })
  }
}

const register = async (req, res) => {
  try {
    const created = await registerOAuthClient({
      clientName: req.body?.client_name,
      redirectUris: req.body?.redirect_uris
    })
    return res.status(201).json(created)
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      error: error.code || 'INVALID_CLIENT_METADATA',
      message: error.message
    })
  }
}

const token = async (req, res) => {
  try {
    const grantType = req.body.grant_type
    if (grantType === 'refresh_token') {
      const refreshed = await refreshAccessToken({
        refreshToken: req.body.refresh_token,
        clientId: req.body.client_id
      })
      return res.json(refreshed)
    }
    if (grantType !== 'authorization_code') {
      return res.status(400).json({
        error: 'unsupported_grant_type',
        error_description: 'Solo se admite authorization_code.'
      })
    }

    const result = await exchangeCodeForTokens({
      code: req.body.code,
      codeVerifier: req.body.code_verifier,
      clientId: req.body.client_id,
      redirectUri: req.body.redirect_uri
    })

    return res.json(result)
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      error: error.code || 'invalid_grant',
      error_description: error.message
    })
  }
}

const listConnections = async (req, res) => {
  try {
    const connections = await listAuthorizations(req.user.idUser)
    return res.json(connections)
  } catch (error) {
    const { status, message } = describeError(error, 'List OAuth connections')
    return res.status(status).json({ message })
  }
}

const revokeConnection = async (req, res) => {
  try {
    await revokeAuthorization(req.user.idUser, Number(req.params.authorizationId))
    return res.status(204).send()
  } catch (error) {
    const { status, message } = describeError(error, 'Revoke OAuth connection')
    return res.status(status).json({ message })
  }
}

module.exports = {
  authorize,
  decide,
  register,
  token,
  listConnections,
  revokeConnection,
  getFrontBaseUrl,
  buildSuccessRedirect,
  consentPath
}
