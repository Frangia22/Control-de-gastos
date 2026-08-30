vi.mock('../helpers/conversionContext', () => ({
  getRatesForConversion: vi.fn().mockResolvedValue({ ok: false })
}))

const { Movement, Category, WayToPay } = require('../models')
const { McpPendingOperation } = require('../models')
const { proposeExpense } = require('../mcp/tools/proposeExpense')
const { confirmWrite } = require('../mcp/tools/confirmWrite')
const movementsService = require('../services/movements')

const mockReq = { mcpUser: { idUser: 7 } }

describe('mcpTools integration', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-1',
      expiresAt: new Date(Date.now() + 900000)
    })
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 4, name: 'Comida' }])
    vi.spyOn(WayToPay, 'findAll').mockResolvedValue([{ id: 1, name: 'Efectivo' }])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('proposeExpense + confirmWrite persiste movement con sourceChannel mcp', async () => {
    const proposal = await proposeExpense(mockReq, {
      amount: 12000,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo'
    })

    expect(proposal.pendingOperationId).toBe('pending-1')

    const pendingRecord = {
      id: 'pending-1',
      status: 'pending',
      expiresAt: new Date(Date.now() + 900000),
      operationType: 'expense',
      payload: {
        amount: 12000,
        currencyCode: 'ARS',
        idCategory: 4,
        idWayToPay: 1,
        date: new Date().toISOString(),
        idUser: 7
      },
      update: vi.fn().mockResolvedValue(undefined),
      reload: vi.fn()
    }

    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pendingRecord)
    vi.spyOn(movementsService, 'createMovement').mockResolvedValue({ id: 2048 })

    const result = await confirmWrite(mockReq, { pendingOperationId: 'pending-1' })

    expect(result.status).toBe('confirmed')
    expect(movementsService.createMovement).toHaveBeenCalledWith(expect.objectContaining({
      sourceChannel: 'mcp'
    }))
  })
})
