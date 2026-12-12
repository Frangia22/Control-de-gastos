const express = require('express')

const router = express.Router()

function buildIssuer (req) {
  const configured = String(process.env.PUBLIC_API_URL || '').trim().replace(/\/$/, '')
  if (configured) return configured
  if (process.env.ENVIRONMENT !== 'production') {
    return `${req.protocol}://${req.get('host')}`
  }
  return ''
}

router.get('/oauth-authorization-server', (req, res) => {
  const issuer = buildIssuer(req)
  if (!issuer) {
    return res.status(500).json({ error: 'PUBLIC_API_URL no está configurada' })
  }
  res.json({
    issuer,
    authorization_endpoint: `${issuer}/v1/mcp/oauth/authorize`,
    token_endpoint: `${issuer}/v1/mcp/oauth/token`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    registration_endpoint: `${issuer}/v1/mcp/oauth/register`,
    code_challenge_methods_supported: ['S256'],
    scopes_supported: ['mcp:tools'],
    token_endpoint_auth_methods_supported: ['none']
  })
})

module.exports = router
