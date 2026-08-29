const { resolveCurrencyCode } = require('./currencyValidation')

const validatePositiveAmount = (amount, fieldName = 'monto') => {
  const numericAmount = Number(amount)
  if (!amount && amount !== 0) {
    const error = new Error(`El ${fieldName} no puede estar vacío.`)
    error.statusCode = 400
    throw error
  }
  if (Number.isNaN(numericAmount) || numericAmount <= 0) {
    const error = new Error(`El ${fieldName} debe ser mayor a cero.`)
    error.statusCode = 400
    throw error
  }
  return numericAmount
}

const validateWalletName = (name) => {
  const trimmed = String(name || '').trim()
  if (!trimmed) {
    const error = new Error('El nombre de la wallet no puede estar vacío.')
    error.statusCode = 400
    throw error
  }
  return trimmed
}

const validateTransactionType = (type) => {
  if (!['deposit', 'withdrawal'].includes(type)) {
    const error = new Error('El tipo de movimiento de ahorro no es válido.')
    error.statusCode = 400
    throw error
  }
  return type
}

const validateCurrencyCode = (currencyCode) => resolveCurrencyCode(currencyCode)

const validateLinkMonthlyFlow = ({ linkMonthlyFlow, idCategory, idWayToPay }) => {
  if (!linkMonthlyFlow) return
  if (!idCategory) {
    const error = new Error('La categoría es obligatoria para vincular con el flujo mensual.')
    error.statusCode = 400
    throw error
  }
  if (!idWayToPay) {
    const error = new Error('La forma de pago es obligatoria para vincular con el flujo mensual.')
    error.statusCode = 400
    throw error
  }
}

module.exports = {
  validatePositiveAmount,
  validateWalletName,
  validateTransactionType,
  validateCurrencyCode,
  validateLinkMonthlyFlow
}
