vi.mock('../helpers/conversionContext', () => ({
  getRatesForConversion: vi.fn().mockResolvedValue({ ok: false })
}))

const { Movement, WalletTransaction, UserWallet, WalletInitialBalance, sequelize } = require('../models')
const { registerTransaction } = require('../services/savings')

const mockReq = { user: { idUser: 7 } }

describe('savings linking (RF-10)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('depósito vinculado crea egreso mensual con mismo monto y moneda', async () => {
    vi.spyOn(sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({ id: 1, idUser: 7, name: 'Ripio' })
    vi.spyOn(WalletInitialBalance, 'findAll').mockResolvedValue([])
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([])
    const movementCreate = vi.spyOn(Movement, 'create').mockResolvedValue({ id: 500 })
    vi.spyOn(WalletTransaction, 'create').mockResolvedValue({ id: 20, linkedMovementId: 500 })

    await registerTransaction(mockReq, 1, {
      type: 'deposit',
      amount: 250,
      currencyCode: 'USD',
      linkMonthlyFlow: true,
      idCategory: 4,
      idWayToPay: 2,
      detail: 'Ahorro mensual'
    })

    expect(movementCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        idUser: 7,
        amount: 250,
        currencyCode: 'USD',
        idMovementType: 2,
        idCategory: 4,
        idWayToPay: 2,
        detail: 'Ahorro mensual',
        status: 'Pagado'
      }),
      expect.objectContaining({ transaction: expect.any(Object) })
    )
  })

  it('retiro vinculado crea ingreso mensual con mismo monto y moneda', async () => {
    vi.spyOn(sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({ id: 1, idUser: 7, name: 'Ripio' })
    vi.spyOn(WalletInitialBalance, 'findAll').mockResolvedValue([
      { currencyCode: 'USD', amount: 500 }
    ])
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([])
    const movementCreate = vi.spyOn(Movement, 'create').mockResolvedValue({ id: 501 })
    vi.spyOn(WalletTransaction, 'create').mockResolvedValue({ id: 21, linkedMovementId: 501 })

    await registerTransaction(mockReq, 1, {
      type: 'withdrawal',
      amount: 100,
      currencyCode: 'USD',
      linkMonthlyFlow: true,
      idCategory: 8,
      idWayToPay: 1
    })

    expect(movementCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        idMovementType: 1,
        amount: 100,
        currencyCode: 'USD',
        idCategory: 8,
        idWayToPay: 1
      }),
      expect.any(Object)
    )
  })

  it('sin vinculación no crea movimiento mensual', async () => {
    vi.spyOn(sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(UserWallet, 'findOne').mockResolvedValue({ id: 1, idUser: 7, name: 'Ripio' })
    vi.spyOn(WalletInitialBalance, 'findAll').mockResolvedValue([])
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([])
    const movementCreate = vi.spyOn(Movement, 'create')
    vi.spyOn(WalletTransaction, 'create').mockResolvedValue({ id: 22, linkedMovementId: null })

    await registerTransaction(mockReq, 1, {
      type: 'deposit',
      amount: 75,
      currencyCode: 'ARS',
      linkMonthlyFlow: false
    })

    expect(movementCreate).not.toHaveBeenCalled()
    expect(WalletTransaction.create).toHaveBeenCalledWith(
      expect.objectContaining({ linkedMovementId: null }),
      expect.any(Object)
    )
  })
})
