const {
  propagateMonetaryUpdateFromWalletTransaction,
  cascadeDeleteWalletTransaction
} = require('../helpers/linkedMovementSync')

describe('linkedMovementSync', () => {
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
})
