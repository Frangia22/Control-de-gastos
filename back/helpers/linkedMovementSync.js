const { Movement, WalletTransaction } = require('../models')

const findLinkedWalletTransaction = async (movementId, transaction) => {
  return WalletTransaction.findOne({
    where: { linkedMovementId: movementId },
    transaction
  })
}

const findLinkedMovement = async (walletTransaction, transaction) => {
  if (!walletTransaction?.linkedMovementId) return null
  return Movement.findByPk(walletTransaction.linkedMovementId, { transaction })
}

const syncWalletTransactionToMovement = async (walletTransaction, monetaryFields, transaction) => {
  if (!walletTransaction?.linkedMovementId) return null

  await Movement.update(monetaryFields, {
    where: { id: walletTransaction.linkedMovementId, idUser: walletTransaction.idUser },
    transaction
  })

  return walletTransaction.linkedMovementId
}

const syncMovementToWalletTransaction = async (movement, monetaryFields, transaction) => {
  const walletTransaction = await findLinkedWalletTransaction(movement.id, transaction)
  if (!walletTransaction) return null

  await WalletTransaction.update(monetaryFields, {
    where: { id: walletTransaction.id, idUser: movement.idUser },
    transaction
  })

  return walletTransaction.id
}

const deleteLinkedMovement = async (walletTransaction, transaction) => {
  if (!walletTransaction?.linkedMovementId) return
  await Movement.destroy({
    where: { id: walletTransaction.linkedMovementId, idUser: walletTransaction.idUser },
    transaction
  })
}

const deleteLinkedWalletTransaction = async (movement, transaction) => {
  const walletTransaction = await findLinkedWalletTransaction(movement.id, transaction)
  if (!walletTransaction) return
  await WalletTransaction.destroy({
    where: { id: walletTransaction.id, idUser: movement.idUser },
    transaction
  })
}

const cascadeDeleteWalletTransaction = async (walletTransaction, transaction) => {
  await deleteLinkedMovement(walletTransaction, transaction)
  await WalletTransaction.destroy({
    where: { id: walletTransaction.id, idUser: walletTransaction.idUser },
    transaction
  })
}

const cascadeDeleteMovement = async (movement, transaction) => {
  await deleteLinkedWalletTransaction(movement, transaction)
  await Movement.destroy({
    where: { id: movement.id, idUser: movement.idUser },
    transaction
  })
}

const propagateMonetaryUpdateFromWalletTransaction = async (walletTransaction, updates, transaction) => {
  return syncWalletTransactionToMovement(walletTransaction, updates, transaction)
}

const propagateMonetaryUpdateFromMovement = async (movement, updates, transaction) => {
  return syncMovementToWalletTransaction(movement, updates, transaction)
}

module.exports = {
  findLinkedWalletTransaction,
  findLinkedMovement,
  syncWalletTransactionToMovement,
  syncMovementToWalletTransaction,
  cascadeDeleteWalletTransaction,
  cascadeDeleteMovement,
  propagateMonetaryUpdateFromWalletTransaction,
  propagateMonetaryUpdateFromMovement
}
