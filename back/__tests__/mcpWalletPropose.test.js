const { McpPendingOperation } = require('../models')
const walletNaming = require('../helpers/walletNaming')
const { proposeWallet } = require('../mcp/tools/proposeWallet')
const { persistPendingOperation } = require('../services/mcpWriteExecutor')
const { confirmWrite } = require('../services/mcpPendingOperations')
const savingsService = require('../services/savings')

const mockReq = { mcpUser: { idUser: 7 } }

describe('proposeWallet', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-wallet',
      expiresAt: new Date('2026-12-04T18:15:00.000Z')
    })
    vi.spyOn(walletNaming, 'ensureUniqueWalletName').mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('crea la propuesta con saldo inicial', async () => {
    await proposeWallet(mockReq, {
      name: ' Viaje ',
      initialBalances: [{ currencyCode: 'USD', amount: 500 }]
    })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.operationType).toBe('wallet_create')
    expect(created.payload).toMatchObject({
      idUser: 7,
      name: 'Viaje',
      initialBalances: [{ currencyCode: 'USD', amount: 500 }]
    })
    expect(created.summaryEs).toBe('Crear la wallet «Viaje» con saldo inicial de $500 USD.')
  })

  it('crea la propuesta sin saldo inicial', async () => {
    await proposeWallet(mockReq, { name: 'Viaje' })

    expect(McpPendingOperation.create.mock.calls[0][0].summaryEs).toBe(
      'Crear la wallet «Viaje» sin saldo inicial.'
    )
  })

  it('un nombre repetido no crea pendiente', async () => {
    walletNaming.ensureUniqueWalletName.mockRejectedValue(
      new Error('Ya existe una wallet con ese nombre en tu cuenta.')
    )

    const result = await proposeWallet(mockReq, { name: 'Viaje' })

    expect(result.error).toBe('INVALID_WALLET')
    expect(result.message).toMatch(/nombre/)
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })
})

describe('confirm wallet_create', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('reutiliza createWallet', async () => {
    vi.spyOn(savingsService, 'createWallet').mockResolvedValue({ id: 15 })

    const result = await persistPendingOperation(mockReq, {
      idUser: 7,
      name: 'Viaje',
      initialBalances: [{ currencyCode: 'USD', amount: 500 }]
    }, 'wallet_create')

    expect(savingsService.createWallet).toHaveBeenCalledWith(mockReq, {
      name: 'Viaje',
      initialBalances: [{ currencyCode: 'USD', amount: 500 }]
    })
    expect(result).toMatchObject({ entity: 'wallet', id: 15, message: 'Wallet creada correctamente.' })
  })

  it('no marca la operación como confirmada si el nombre se ocupó', async () => {
    const pending = {
      id: 'uuid-wallet',
      status: 'pending',
      operationType: 'wallet_create',
      payload: { idUser: 7, name: 'Viaje', initialBalances: [] },
      expiresAt: new Date(Date.now() + 60000),
      update: vi.fn(),
      reload: vi.fn()
    }
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pending)
    const persistFn = vi.fn().mockRejectedValue(new Error('Ya existe una wallet con ese nombre en tu cuenta.'))

    await expect(confirmWrite({
      pendingOperationId: 'uuid-wallet',
      idUser: 7,
      persistFn
    })).rejects.toThrow(/nombre/)
    expect(pending.update).not.toHaveBeenCalled()
    expect(pending.status).toBe('pending')
  })
})
