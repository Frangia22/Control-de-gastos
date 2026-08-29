function belongsToUser (wallet, userId) {
  if (!wallet) return false
  const walletUserId = wallet.idUser ?? wallet.dataValues?.idUser
  return Number(walletUserId) === Number(userId)
}

function assertWalletOwnership (wallet, userId) {
  if (!belongsToUser(wallet, userId)) {
    const error = new Error('Forbidden')
    error.statusCode = 403
    throw error
  }
}

module.exports = {
  belongsToUser,
  assertWalletOwnership
}
