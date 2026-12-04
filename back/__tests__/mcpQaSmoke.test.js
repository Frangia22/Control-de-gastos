/**
 * Smoke de contratos Entrega 2.1 — sustituto automatizado del QA manual de API.
 * Los clientes externos (Cursor, ChatGPT, etc.) siguen requiriendo verificación en dispositivo real.
 */
const { buildSuccessRedirect } = require('../controllers/mcpOAuth')
const {
  createPersonalAccessToken,
  listPersonalAccessTokens,
  revokePersonalAccessToken
} = require('../services/mcpPersonalAccessTokens')
const { McpPersonalAccessToken } = require('../models')
const { MCP_CATALOG_TOOL_NAMES } = require('../mcp/server')
const mcpOAuthService = require('../services/mcpOAuth')
const patService = require('../services/mcpPersonalAccessTokens')
const { mcpAuthMiddleware } = require('../helpers/mcpAuth')

describe('mcp QA smoke Entrega 2.1', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('camino C: crear PAT → listar sin secreto → revocar', async () => {
    vi.spyOn(McpPersonalAccessToken, 'count').mockResolvedValue(0)
    vi.spyOn(McpPersonalAccessToken, 'create').mockResolvedValue({
      id: 1,
      label: 'Cursor local',
      tokenPrefix: 'ft_pat_abcd1234',
      createdAt: new Date()
    })
    vi.spyOn(McpPersonalAccessToken, 'findAll').mockResolvedValue([
      { id: 1, label: 'Cursor local', tokenPrefix: 'ft_pat_abcd1234', createdAt: new Date() }
    ])
    const update = vi.fn()
    vi.spyOn(McpPersonalAccessToken, 'findOne').mockResolvedValue({ id: 1, idUser: 7, update })

    const created = await createPersonalAccessToken(7, 'Cursor local')
    expect(created.token).toMatch(/^ft_pat_/)

    const list = await listPersonalAccessTokens(7)
    expect(list[0].token).toBeUndefined()

    await revokePersonalAccessToken(7, 1)
    expect(update).toHaveBeenCalled()
  })

  it('camino B: redirect de éxito OAuth web', () => {
    process.env.CORS = 'http://localhost:5173'
    const url = buildSuccessRedirect('cursor-desktop', 'connected')
    expect(url).toContain('/ai-connections/success')
    expect(url).toContain('status=connected')
  })

  it('camino A: catálogo MCP completo', () => {
    expect(MCP_CATALOG_TOOL_NAMES).toHaveLength(14)
  })

  it('Bearer PAT autoriza middleware MCP', async () => {
    vi.spyOn(mcpOAuthService, 'validateAccessToken').mockResolvedValue(null)
    vi.spyOn(patService, 'validatePersonalAccessToken').mockResolvedValue({
      idUser: 7,
      tokenId: 1,
      authType: 'pat'
    })

    const req = { headers: { authorization: 'Bearer ft_pat_smoke' } }
    const next = vi.fn()
    await mcpAuthMiddleware(req, {}, next)
    expect(next).toHaveBeenCalled()
  })
})
