const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js')
const { createMcpServer, MCP_CATALOG_TOOL_NAMES } = require('../mcp/server')

describe('mcp server catalog', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('expone las tools del catálogo', () => {
    expect(MCP_CATALOG_TOOL_NAMES).toHaveLength(14)
    expect(MCP_CATALOG_TOOL_NAMES).toEqual(expect.arrayContaining([
      'proposeIncome',
      'proposeExpense',
      'proposeSavingsDeposit',
      'proposeSavingsWithdrawal',
      'confirmWrite',
      'listMovements',
      'getMonthlySummary',
      'getSavingsTotal',
      'listCategories',
      'listWaysToPay',
      'listWallets',
      'getYearSummary',
      'getBudgetStatus',
      'listWalletTransactions'
    ]))
  })

  it('registra cada tool al crear el servidor', () => {
    const registered = []
    vi.spyOn(McpServer.prototype, 'registerTool').mockImplementation(function (name) {
      registered.push(name)
    })

    createMcpServer({ mcpUser: { idUser: 7 } })

    expect(registered.sort()).toEqual([...MCP_CATALOG_TOOL_NAMES].sort())
  })
})
