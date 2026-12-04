const { Category, WayToPay, UserWallet } = require('../models')
const { McpPendingOperation } = require('../models')
const { proposeIncome } = require('../mcp/tools/proposeIncome')
const { proposeExpense } = require('../mcp/tools/proposeExpense')
const { proposeSavingsDeposit, proposeSavingsWithdrawal } = require('../mcp/tools/proposeSavingsDeposit')

const mockReq = { mcpUser: { idUser: 7 } }

describe('mcp propose tools', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-2',
      expiresAt: new Date(Date.now() + 900000)
    })
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 2, name: 'Sueldo' }])
    vi.spyOn(WayToPay, 'findAll').mockResolvedValue([{ id: 1, name: 'Transferencia' }])
    vi.spyOn(UserWallet, 'findAll').mockResolvedValue([{ id: 3, name: 'Ripio' }])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('proposeIncome crea propuesta sin persistir', async () => {
    const proposal = await proposeIncome(mockReq, {
      amount: 50000,
      categoryName: 'Sueldo',
      wayToPayName: 'Transferencia'
    })

    expect(proposal.pendingOperationId).toBe('pending-2')
    expect(proposal.summary).toMatch(/Ingreso/)
  })

  it('rechaza egreso sin categoría en español', async () => {
    const result = await proposeExpense(mockReq, {
      amount: 100,
      wayToPayName: 'Efectivo'
    })

    expect(result.error).toBe('CATEGORY_REQUIRED')
    expect(result.message).toMatch(/categoría/i)
  })

  it('completa el detalle con la categoría cuando no viene', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 4, name: 'Comida' }])

    const proposal = await proposeExpense(mockReq, {
      amount: 1500,
      categoryName: 'Comida',
      wayToPayName: 'Transferencia'
    })

    expect(proposal.pendingOperationId).toBe('pending-2')
    expect(McpPendingOperation.create).toHaveBeenCalledWith(expect.objectContaining({
      payload: expect.objectContaining({ detail: 'Comida', amount: 1500 })
    }), expect.any(Object))
  })

  it('rechaza un detalle que no llega a tres caracteres ni se puede reemplazar', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 4, name: 'TV' }])

    const result = await proposeExpense(mockReq, {
      amount: 1500,
      categoryName: 'TV',
      wayToPayName: 'Transferencia',
      detail: 'ab'
    })

    expect(result.error).toBe('INVALID_MOVEMENT')
    expect(result.message).toMatch(/detalle/i)
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('rechaza monto inválido', async () => {
    const result = await proposeExpense(mockReq, {
      amount: 0,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo'
    })

    expect(result.error).toBe('INVALID_AMOUNT')
  })

  it('proposeSavingsDeposit crea propuesta para wallet existente', async () => {
    const proposal = await proposeSavingsDeposit(mockReq, {
      walletName: 'Ripio',
      amount: 1000
    })

    expect(proposal.pendingOperationId).toBe('pending-2')
    expect(proposal.summary).toMatch(/Depósito/)
  })

  it('proposeSavingsWithdrawal rechaza saldo insuficiente', async () => {
    vi.spyOn(require('../services/mcpSavingsContext'), 'loadWalletBalancesForMcp')
      .mockResolvedValue({ balances: { ARS: 50 } })

    const result = await proposeSavingsWithdrawal(mockReq, {
      walletName: 'Ripio',
      amount: 500,
      currencyCode: 'ARS'
    })

    expect(result.error).toBe('INSUFFICIENT_BALANCE')
    expect(result.message).toMatch(/insuficiente/i)
  })
})
