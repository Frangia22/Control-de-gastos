const {
  UserWallet,
  WalletInitialBalance,
  WalletTransaction
} = require('../models')
const { computeWalletBalances } = require('../helpers/walletBalances')

async function loadWalletBalancesForMcp (walletId, idUser) {
  const wallet = await UserWallet.findOne({
    where: { id: walletId, idUser }
  })
  if (!wallet) {
    const error = new Error('Wallet no encontrada.')
    error.statusCode = 404
    throw error
  }

  const initialBalances = await WalletInitialBalance.findAll({
    where: { idUserWallet: walletId }
  })
  const transactions = await WalletTransaction.findAll({
    where: { idUserWallet: walletId, idUser }
  })

  return {
    wallet,
    balances: computeWalletBalances(initialBalances, transactions)
  }
}

module.exports = {
  loadWalletBalancesForMcp
}
