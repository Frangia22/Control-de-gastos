const express = require('express')

const router = express.Router()

function buildIssuer (req) {
  return `${req.protocol}://${req.get('host')}`
}

router.get('/oauth-authorization-server', (req, res) => {
  const issuer = buildIssuer(req)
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
