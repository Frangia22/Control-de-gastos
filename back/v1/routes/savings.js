const express = require('express')
const { savingsController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')

const router = express.Router()

router.get('/wallets', checkToken, savingsController.listWallets)
router.post('/wallets', checkToken, savingsController.createWallet)
router.get('/wallets/:id', checkToken, savingsController.getWalletById)
router.patch('/wallets/:id', checkToken, savingsController.renameWallet)
router.delete('/wallets/:id', checkToken, savingsController.deleteWallet)
router.post('/wallets/:id/transactions', checkToken, savingsController.registerTransaction)
router.patch('/transactions/:transactionId', checkToken, savingsController.updateWalletTransaction)
router.delete('/transactions/:transactionId', checkToken, savingsController.deleteWalletTransaction)
router.post('/transfers', checkToken, savingsController.transferBetweenWallets)
router.get('/total', checkToken, savingsController.getSavingsTotal)

module.exports = router
