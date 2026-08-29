const { Movement, WalletTransaction } = require('../models')
const {
  propagateMonetaryUpdateFromWalletTransaction,
  cascadeDeleteWalletTransaction
} = require('../helpers/linkedMovementSync')

describe('linkedMovementSync', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it('no propaga si no hay movimiento vinculado', async () => {
    await expect(
      propagateMonetaryUpdateFromWalletTransaction(
        { id: 1, idUser: 7, linkedMovementId: null },
        { amount: 150, currencyCode: 'USD' }
      )
    ).resolves.toBeNull()
  })

  it('no elimina movimiento si la transacción no está vinculada', async () => {
    await expect(
      cascadeDeleteWalletTransaction({ id: 1, idUser: 7, linkedMovementId: null })
    ).resolves.toBeUndefined()
  })

  it('propaga monto y moneda al movimiento mensual vinculado', async () => {
    const updateSpy = vi.spyOn(Movement, 'update').mockResolvedValue([1])

    await propagateMonetaryUpdateFromWalletTransaction(
      { id: 10, idUser: 7, linkedMovementId: 55 },
      { amount: 200, currencyCode: 'USD' },
      {}
    )

    expect(updateSpy).toHaveBeenCalledWith(
      { amount: 200, currencyCode: 'USD' },
      expect.objectContaining({ where: { id: 55, idUser: 7 } })
    )
    expect(updateSpy.mock.calls[0][0]).not.toHaveProperty('detail')
    expect(updateSpy.mock.calls[0][0]).not.toHaveProperty('notes')
  })

  it('elimina en cascada el movimiento mensual y la transacción de ahorro', async () => {
    const movementDestroy = vi.spyOn(Movement, 'destroy').mockResolvedValue(1)
    const txDestroy = vi.spyOn(WalletTransaction, 'destroy').mockResolvedValue(1)

    await cascadeDeleteWalletTransaction(
      { id: 10, idUser: 7, linkedMovementId: 55 },
      {}
    )

    expect(movementDestroy).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 55, idUser: 7 } })
    )
    expect(txDestroy).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 10, idUser: 7 } })
    )
  })
})
