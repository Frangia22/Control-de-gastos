const { McpOAuthClient } = require('../models')
const { getMcpSetup } = require('../services/mcpSetup')

describe('mcpSetup', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('devuelve URLs y clientes QA', async () => {
    vi.spyOn(McpOAuthClient, 'findOrCreate').mockResolvedValue([{}, false])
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

  it('crea los cuatro clientes si la tabla está vacía', async () => {
    const stored = []
    vi.spyOn(McpOAuthClient, 'findOrCreate').mockImplementation(async ({ where, defaults }) => {
      stored.push({ clientId: where.clientId, label: defaults.label, status: true })
      return [stored[stored.length - 1], true]
    })
    vi.spyOn(McpOAuthClient, 'findAll').mockImplementation(async () => stored)

    const setup = await getMcpSetup({
      protocol: 'http',
      get: () => 'localhost:4001'
    })

    expect(setup.clients.map((client) => client.label).sort()).toEqual([
      'ChatGPT',
      'Claude Desktop',
      'Cursor',
      'OpenCode'
    ])
  })
})
