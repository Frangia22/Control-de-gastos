vi.mock('../helpers/conversionContext', () => ({
  getRatesForConversion: vi.fn().mockResolvedValue({ ok: false })
}))

const {
  Movement,
  WalletTransaction,
  UserWallet,
  WalletInitialBalance,
  sequelize
} = require('../models')
const { transferBetweenWallets } = require('../services/savings')

const mockReq = { user: { idUser: 7 } }

const setupWalletMocks = ({ from, to }) => {
  vi.spyOn(sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
  vi.spyOn(UserWallet, 'findOne').mockImplementation(async ({ where }) => {
    const config = where.id === from.id ? from : where.id === to.id ? to : null
    if (!config) {
      const error = new Error('Wallet no encontrada.')
      error.statusCode = 404
      throw error
    }
    return {
      id: where.id,
      idUser: 7,
      name: config.name,
      destroy: vi.fn()
    }
  })
  vi.spyOn(WalletInitialBalance, 'findAll').mockImplementation(async ({ where }) => {
    if (where.idUserWallet === from.id) return from.initialBalances || []
    if (where.idUserWallet === to.id) return to.initialBalances || []
    return []
  })
  vi.spyOn(WalletTransaction, 'findAll').mockImplementation(async ({ where }) => {
    if (where.idUserWallet === from.id) return from.transactions || []
    if (where.idUserWallet === to.id) return to.transactions || []
    return []
  })
}

describe('savings.transfer (RF-12)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('registra retiro y depósito atómicos en la misma moneda', async () => {
    setupWalletMocks({
      from: { id: 1, name: 'Origen', initialBalances: [{ currencyCode: 'USD', amount: 200 }] },
      to: { id: 2, name: 'Destino', initialBalances: [] }
    })
    const txCreate = vi.spyOn(WalletTransaction, 'create').mockResolvedValue({ id: 1 })

    const result = await transferBetweenWallets(mockReq, {
      fromWalletId: 1,
      toWalletId: 2,
      amount: 50,
      currencyCode: 'USD'
    })

    expect(txCreate).toHaveBeenCalledTimes(2)
    expect(txCreate.mock.calls[0][0]).toMatchObject({
      type: 'withdrawal',
      amount: 50,
      currencyCode: 'USD',
      idUserWallet: 1
    })
    expect(txCreate.mock.calls[1][0]).toMatchObject({
      type: 'deposit',
      amount: 50,
      currencyCode: 'USD',
      idUserWallet: 2
    })
    expect(txCreate.mock.calls[0][0].transferGroupId).toBe(txCreate.mock.calls[1][0].transferGroupId)
    expect(result.monthlyFlowLinked).toBe(false)
    expect(result.linkedMovementIds).toEqual([])
  })

  it('rechaza transferencia con saldo insuficiente sin crear movimientos', async () => {
    setupWalletMocks({
      from: { id: 1, name: 'Origen', initialBalances: [{ currencyCode: 'USD', amount: 30 }] },
      to: { id: 2, name: 'Destino', initialBalances: [] }
    })
    const txCreate = vi.spyOn(WalletTransaction, 'create')

    await expect(transferBetweenWallets(mockReq, {
      fromWalletId: 1,
      toWalletId: 2,
      amount: 100,
      currencyCode: 'USD'
    })).rejects.toThrow(/Saldo insuficiente/)

    expect(txCreate).not.toHaveBeenCalled()
  })

  it('rechaza transferencia a la misma wallet', async () => {
    await expect(transferBetweenWallets(mockReq, {
      fromWalletId: 5,
      toWalletId: 5,
      amount: 10,
      currencyCode: 'ARS'
    })).rejects.toThrow(/misma wallet/)
  })

  it('vinculación opcional crea egreso e ingreso mensuales', async () => {
    setupWalletMocks({
      from: { id: 1, name: 'Origen', initialBalances: [{ currencyCode: 'USD', amount: 100 }] },
      to: { id: 2, name: 'Destino', initialBalances: [] }
    })
    const movementCreate = vi.spyOn(Movement, 'create')
      .mockResolvedValueOnce({ id: 10 })
      .mockResolvedValueOnce({ id: 11 })
    vi.spyOn(WalletTransaction, 'create').mockResolvedValue({ id: 1 })

    const result = await transferBetweenWallets(mockReq, {
      fromWalletId: 1,
      toWalletId: 2,
      amount: 40,
      currencyCode: 'USD',
      linkMonthlyFlow: true,
      idCategoryExpense: 2,
      idCategoryIncome: 5,
      idWayToPay: 1
    })

    expect(movementCreate).toHaveBeenCalledTimes(2)
    expect(movementCreate.mock.calls[0][0].idMovementType).toBe(1)
    expect(movementCreate.mock.calls[1][0].idMovementType).toBe(2)
    expect(result.monthlyFlowLinked).toBe(true)
    expect(result.linkedMovementIds).toEqual([10, 11])
  })

  it('rechaza vinculación de transferencia sin categoría de ingreso', async () => {
    setupWalletMocks({
      from: { id: 1, name: 'Origen', initialBalances: [{ currencyCode: 'USD', amount: 100 }] },
      to: { id: 2, name: 'Destino', initialBalances: [] }
    })
    const movementCreate = vi.spyOn(Movement, 'create')
    const txCreate = vi.spyOn(WalletTransaction, 'create')

    await expect(transferBetweenWallets(mockReq, {
      fromWalletId: 1,
      toWalletId: 2,
      amount: 40,
      currencyCode: 'USD',
      linkMonthlyFlow: true,
      idCategoryExpense: 2,
      idWayToPay: 1
    })).rejects.toThrow(/categoría de ingreso/)

    expect(movementCreate).not.toHaveBeenCalled()
    expect(txCreate).not.toHaveBeenCalled()
  })
})
