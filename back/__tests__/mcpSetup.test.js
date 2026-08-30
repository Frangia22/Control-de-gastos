const { McpOAuthClient } = require('../models')
const { getMcpSetup } = require('../services/mcpSetup')

describe('mcpSetup', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('devuelve URLs y clientes QA', async () => {
    vi.spyOn(McpOAuthClient, 'findAll').mockResolvedValue([
      { clientId: 'cursor-desktop', label: 'Cursor' },
      { clientId: 'chatgpt', label: 'ChatGPT' },
      { clientId: 'claude-desktop', label: 'Claude Desktop' },
      { clientId: 'opencode', label: 'OpenCode' }
    ])

    const req = {
      protocol: 'http',
      get: () => 'localhost:4001'
    }

    const setup = await getMcpSetup(req)

    expect(setup.mcpUrl).toBe('http://localhost:4001/v1/mcp')
    expect(setup.oauthDiscoveryUrl).toBe('http://localhost:4001/.well-known/oauth-authorization-server')
    expect(setup.clients.length).toBeGreaterThanOrEqual(4)
    expect(setup.clients[0]).toHaveProperty('mcpJsonPat')
    expect(setup.clients[0]).toHaveProperty('mcpJsonOAuth')
  })
})
