const { McpPendingOperation } = require('../models')
const { Category, WayToPay } = require('../models')
const { proposeSavingsDeposit } = require('../mcp/tools/proposeSavingsDeposit')
const { confirmWrite } = require('../mcp/tools/confirmWrite')
const savingsService = require('../services/savings')

const mockReq = { mcpUser: { idUser: 7 } }

describe('mcp savings integration', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-sav-1',
      expiresAt: new Date(Date.now() + 900000)
    })
    vi.spyOn(require('../models').UserWallet, 'findAll').mockResolvedValue([{ id: 3, name: 'Ripio' }])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('proposeSavingsDeposit + confirmWrite persiste con sourceChannel mcp', async () => {
    const proposal = await proposeSavingsDeposit(mockReq, {
      walletName: 'Ripio',
      amount: 300,
      currencyCode: 'ARS'
    })

    expect(proposal.pendingOperationId).toBe('pending-sav-1')

    const pendingRecord = {
      id: 'pending-sav-1',
      status: 'pending',
      expiresAt: new Date(Date.now() + 900000),
      operationType: 'savings_deposit',
      payload: {
        amount: 300,
        currencyCode: 'ARS',
        idUserWallet: 3,
        walletName: 'Ripio',
        date: new Date().toISOString(),
        notes: null,
        idUser: 7
      },
      update: vi.fn().mockResolvedValue(undefined),
      reload: vi.fn()
    }

    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pendingRecord)
    vi.spyOn(savingsService, 'registerTransaction').mockResolvedValue({
      transaction: { id: 55 }
    })

    const result = await confirmWrite(mockReq, { pendingOperationId: 'pending-sav-1' })

    expect(result.status).toBe('confirmed')
    expect(savingsService.registerTransaction).toHaveBeenCalledWith(
      mockReq,
      3,
      expect.objectContaining({ sourceChannel: 'mcp', linkMonthlyFlow: false })
    )
  })
})
