const {
  createAuthorizationCode,
  createWebAuthorization,
  exchangeCodeForTokens,
  revokeAuthorization,
  listAuthorizations
} = require('../services/mcpOAuth')
const { getMcpMessage } = require('../helpers/mcpMessages')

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

const renderConsentPage = ({ clientLabel, approveUrl, denyUrl }) => `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Conectar asistente de IA</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 480px; margin: 40px auto; padding: 0 16px; }
    .card { border: 1px solid #ddd; border-radius: 12px; padding: 24px; }
    .actions { display: flex; gap: 12px; margin-top: 24px; }
    a, button { flex: 1; text-align: center; padding: 12px; border-radius: 8px; text-decoration: none; border: none; cursor: pointer; font-size: 16px; }
    .approve { background: #0f766e; color: white; }
    .deny { background: #f3f4f6; color: #111; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Autorizar ${clientLabel}</h1>
    <p>Este cliente de IA podrá consultar y registrar operaciones en tu cuenta de Finance Tracking.</p>
    <div class="actions">
      <a class="deny" href="${denyUrl}">Denegar</a>
      <a class="approve" href="${approveUrl}">Autorizar</a>
    </div>
  </div>
</body>
</html>`

const authorize = async (req, res) => {
  try {
    const {
      client_id: clientId,
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      state,
      source
    } = req.query
    const isWebFlow = source === 'web'

    if (!req.user?.idUser) {
      const returnUrl = encodeURIComponent(`${req.protocol}://${req.get('host')}${req.originalUrl}`)
      return res.redirect(`${getFrontBaseUrl()}/sign-in?next=${returnUrl}`)
    }

    if (req.query.approved === 'true') {
      if (isWebFlow) {
        await createWebAuthorization({
          idUser: req.user.idUser,
          clientId
        })
        return res.redirect(buildSuccessRedirect(clientId, 'connected'))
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
      return res.redirect(redirect.toString())
    }

    if (req.query.approved === 'false') {
      if (isWebFlow) {
        return res.redirect(buildSuccessRedirect(clientId, 'denied'))
      }

      const redirect = new URL(redirectUri)
      redirect.searchParams.set('error', 'access_denied')
      redirect.searchParams.set('error_description', getMcpMessage('OAUTH_DENIED'))
      if (state) redirect.searchParams.set('state', state)
      return res.redirect(redirect.toString())
    }

    const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}${req.path}`
    const query = new URLSearchParams(req.query)
    const approveQuery = new URLSearchParams(query)
    approveQuery.set('approved', 'true')
    const denyQuery = new URLSearchParams(query)
    denyQuery.set('approved', 'false')

    const { McpOAuthClient } = require('../models')
    const client = await McpOAuthClient.findByPk(clientId)
    const clientLabel = client?.label || clientId

    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.send(renderConsentPage({
      clientLabel,
      approveUrl: `${baseUrl}?${approveQuery.toString()}`,
      denyUrl: `${baseUrl}?${denyQuery.toString()}`
    }))
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      error: error.code || 'INVALID_REQUEST',
      message: error.message
    })
  }
}

const token = async (req, res) => {
  try {
    const grantType = req.body.grant_type
    if (grantType !== 'authorization_code') {
      return res.status(400).json({
        error: 'unsupported_grant_type',
        error_description: 'Solo se admite authorization_code.'
      })
    }

    const result = await exchangeCodeForTokens({
      code: req.body.code,
      codeVerifier: req.body.code_verifier,
      clientId: req.body.client_id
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
    return res.status(500).json({ message: error.message })
  }
}

const revokeConnection = async (req, res) => {
  try {
    await revokeAuthorization(req.user.idUser, Number(req.params.authorizationId))
    return res.status(204).send()
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: error.message })
  }
}

module.exports = {
  authorize,
  token,
  listConnections,
  revokeConnection,
  getFrontBaseUrl,
  buildSuccessRedirect
}
