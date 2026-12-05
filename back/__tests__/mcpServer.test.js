const { z } = require('zod')
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js')
const { createMcpServer, MCP_CATALOG_TOOL_NAMES, movementInputSchema } = require('../mcp/server')

describe('mcp server catalog', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('expone las tools del catálogo', () => {
    expect(MCP_CATALOG_TOOL_NAMES).toHaveLength(20)
    expect(MCP_CATALOG_TOOL_NAMES).toEqual(expect.arrayContaining([
      'proposeIncome',
      'proposeExpense',
      'proposeMovementUpdate',
      'proposeMovementStatus',
      'proposeMovementDelete',
      'proposeBudget',
      'proposeWallet',
      'proposeSavingsDeposit',
      'proposeSavingsWithdrawal',
      'confirmWrite',
      'listMovements',
      'getMonthlySummary',
      'getCategoryBreakdown',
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

  it('las tools de escritura nuevas piden confirmWrite', () => {
    const descriptions = new Map()
    vi.spyOn(McpServer.prototype, 'registerTool').mockImplementation(function (name, config) {
      descriptions.set(name, config.description)
    })

    createMcpServer({ mcpUser: { idUser: 7 } })

    for (const name of [
      'proposeMovementUpdate',
      'proposeMovementStatus',
      'proposeMovementDelete',
      'proposeBudget',
      'proposeWallet'
    ]) {
      expect(descriptions.get(name)).toMatch(/confirmWrite/)
    }
  })

  it('movementInputSchema rechaza status no boolean y texto de más de 255 en español', () => {
    const schema = z.object(movementInputSchema)
    const base = { amount: 15000, categoryName: 'Comida', wayToPayName: 'Efectivo' }

    const invalidStatus = schema.safeParse({ ...base, status: 'no' })
    expect(invalidStatus.success).toBe(false)
    expect(invalidStatus.error.issues[0].message).toMatch(/estado/i)

    const tooLong = schema.safeParse({ ...base, reference: 'r'.repeat(256) })
    expect(tooLong.success).toBe(false)
    expect(tooLong.error.issues[0].message).toMatch(/referencia/i)

    const paidByDefault = schema.safeParse(base)
    expect(paidByDefault.success).toBe(true)
    expect(paidByDefault.data.status).toBeUndefined()
  })
})
