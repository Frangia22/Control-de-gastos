const savingsService = require('../services/savings')
const mcpSavingsContext = require('../services/mcpSavingsContext')
const { persistPendingOperation } = require('../services/mcpWriteExecutor')

const mockReq = { mcpUser: { idUser: 7 } }

describe('mcpWriteExecutor savings', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('persiste depósito con sourceChannel mcp', async () => {
    vi.spyOn(savingsService, 'registerTransaction').mockResolvedValue({
      transaction: { id: 99 }
    })

    const result = await persistPendingOperation(mockReq, {
      idUserWallet: 3,
      idUser: 7,
      amount: 200,
      currencyCode: 'ARS',
      date: new Date().toISOString(),
      notes: null
    }, 'savings_deposit')

    expect(savingsService.registerTransaction).toHaveBeenCalledWith(
      mockReq,
      3,
      expect.objectContaining({
        linkMonthlyFlow: false,
        sourceChannel: 'mcp'
      })
    )
    expect(result.entity).toBe('walletTransaction')
  })

  it('revalida saldo en retiro antes de persistir', async () => {
    vi.spyOn(mcpSavingsContext, 'loadWalletBalancesForMcp').mockResolvedValue({ balances: { ARS: 10 } })

    await expect(persistPendingOperation(mockReq, {
      idUserWallet: 3,
      idUser: 7,
      amount: 500,
      currencyCode: 'ARS',
      date: new Date().toISOString(),
      notes: null
    }, 'savings_withdrawal')).rejects.toThrow()
  })
})
