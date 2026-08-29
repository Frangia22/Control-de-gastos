const { Op } = require('sequelize')
const { UserWallet } = require('../models')

const createHttpError = (message, statusCode) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

const ensureUniqueWalletName = async (idUser, name, excludeWalletId = null, transaction) => {
  const where = { idUser, name }
  if (excludeWalletId) {
    where.id = { [Op.ne]: excludeWalletId }
  }
  const existing = await UserWallet.findOne({ where, transaction })
  if (existing) {
    throw createHttpError('Ya existe una wallet con ese nombre en tu cuenta.', 400)
  }
}

module.exports = {
  ensureUniqueWalletName
}
