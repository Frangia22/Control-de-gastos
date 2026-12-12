const { McpOAuthClient } = require('../models')

const DEFAULT_OAUTH_CLIENTS = [
  { clientId: 'chatgpt', label: 'ChatGPT' },
  { clientId: 'claude-desktop', label: 'Claude Desktop' },
  { clientId: 'cursor-desktop', label: 'Cursor' },
  { clientId: 'opencode', label: 'OpenCode' }
]

async function ensureDefaultClients () {
  await Promise.all(DEFAULT_OAUTH_CLIENTS.map((client) => (
    McpOAuthClient.findOrCreate({
      where: { clientId: client.clientId },
      defaults: { label: client.label, status: true }
    })
  )))
}

function buildBaseUrl (req) {
  const configured = String(process.env.PUBLIC_API_URL || '').trim().replace(/\/$/, '')
  if (configured) return configured
  return `${req.protocol}://${req.get('host')}`
}

function buildMcpJsonPat (mcpUrl, tokenPlaceholder = 'ft_pat_<tu_token>') {
  return {
    mcpServers: {
      'finance-tracking': {
        url: mcpUrl,
        headers: {
          Authorization: `Bearer ${tokenPlaceholder}`
        }
      }
    }
  }
}

function buildMcpJsonOAuth (mcpUrl, clientId) {
  return {
    mcpServers: {
      'finance-tracking': {
        url: mcpUrl,
        auth: {
          CLIENT_ID: clientId,
          scopes: ['mcp:tools']
        }
      }
    }
  }
}

async function getMcpSetup (req) {
  const baseUrl = buildBaseUrl(req)
  const mcpUrl = `${baseUrl}/v1/mcp`
  const oauthDiscoveryUrl = `${baseUrl}/.well-known/oauth-authorization-server`

  await ensureDefaultClients()

  const dbClients = await McpOAuthClient.findAll({
    where: { status: true },
    order: [['label', 'ASC']]
  })

  const clients = dbClients.map((client) => ({
    clientId: client.clientId,
    label: client.label,
    mcpJsonOAuth: buildMcpJsonOAuth(mcpUrl, client.clientId),
    mcpJsonPat: buildMcpJsonPat(mcpUrl)
  }))

  return {
    mcpUrl,
    oauthDiscoveryUrl,
    clients
  }
}

module.exports = {
  getMcpSetup,
  buildMcpJsonPat,
  buildMcpJsonOAuth
}
