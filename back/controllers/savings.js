const { savingsService } = require('../services')

const handleError = (res, error) => {
  const status = error.statusCode || 500
  res.status(status).json({ error: error.message || 'Error interno del servidor' })
}

const listWallets = async (req, res) => {
  try {
    const wallets = await savingsService.listWallets(req)
    res.status(200).json(wallets)
  } catch (error) {
    handleError(res, error)
  }
}

const getWalletById = async (req, res) => {
  try {
    const wallet = await savingsService.getWalletById(req, req.params.id)
    res.status(200).json(wallet)
  } catch (error) {
    handleError(res, error)
  }
}

const createWallet = async (req, res) => {
  try {
    const wallet = await savingsService.createWallet(req, req.body)
    res.status(201).json(wallet)
  } catch (error) {
    handleError(res, error)
  }
}

const renameWallet = async (req, res) => {
  try {
    const wallet = await savingsService.renameWallet(req, req.params.id, req.body)
    res.status(200).json(wallet)
  } catch (error) {
    handleError(res, error)
  }
}

const deleteWallet = async (req, res) => {
  try {
    const result = await savingsService.deleteWallet(req, req.params.id)
    res.status(200).json(result)
  } catch (error) {
    handleError(res, error)
  }
}

const registerTransaction = async (req, res) => {
  try {
    const result = await savingsService.registerTransaction(req, req.params.id, req.body)
    res.status(201).json(result)
  } catch (error) {
    handleError(res, error)
  }
}

const updateWalletTransaction = async (req, res) => {
  try {
    const result = await savingsService.updateWalletTransaction(req, req.params.transactionId, req.body)
    res.status(200).json(result)
  } catch (error) {
    handleError(res, error)
  }
}

const deleteWalletTransaction = async (req, res) => {
  try {
    const result = await savingsService.deleteWalletTransaction(req, req.params.transactionId)
    res.status(200).json(result)
  } catch (error) {
    handleError(res, error)
  }
}

const transferBetweenWallets = async (req, res) => {
  try {
    const result = await savingsService.transferBetweenWallets(req, req.body)
    res.status(201).json(result)
  } catch (error) {
    handleError(res, error)
  }
}

const getSavingsTotal = async (req, res) => {
  try {
    const result = await savingsService.getSavingsTotal(req)
    res.status(200).json(result)
  } catch (error) {
    handleError(res, error)
  }
}

module.exports = {
  listWallets,
  getWalletById,
  createWallet,
  renameWallet,
  deleteWallet,
  registerTransaction,
  updateWalletTransaction,
  deleteWalletTransaction,
  transferBetweenWallets,
  getSavingsTotal
}
