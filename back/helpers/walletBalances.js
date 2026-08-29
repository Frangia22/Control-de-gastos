const { SUPPORTED_CODES } = require('./currencyValidation')

const buildEmptyBalances = () => {
  return SUPPORTED_CODES.reduce((acc, code) => {
    acc[code] = 0
    return acc
  }, {})
}

const computeWalletBalances = (initialBalances = [], transactions = []) => {
  const balances = buildEmptyBalances()

  initialBalances.forEach((entry) => {
    const code = entry.currencyCode || 'ARS'
    if (!balances[code] && balances[code] !== 0) return
    balances[code] += Number(entry.amount) || 0
  })

  transactions.forEach((transaction) => {
    const code = transaction.currencyCode || 'ARS'
    if (balances[code] === undefined) return
    const amount = Number(transaction.amount) || 0
    balances[code] += transaction.type === 'deposit' ? amount : -amount
  })

  Object.keys(balances).forEach((code) => {
    balances[code] = Number(balances[code].toFixed(2))
  })

  return balances
}

const getBalanceForCurrency = (balances, currencyCode) => {
  return Number((balances[currencyCode] || 0).toFixed(2))
}

const isWalletEmpty = (balances) => {
  return SUPPORTED_CODES.every((code) => Math.abs(getBalanceForCurrency(balances, code)) < 0.005)
}

const assertSufficientBalance = (balances, currencyCode, amount) => {
  const available = getBalanceForCurrency(balances, currencyCode)
  if (amount > available) {
    const error = new Error(`Saldo insuficiente en ${currencyCode}. Disponible: ${available}.`)
    error.statusCode = 400
    throw error
  }
}

module.exports = {
  buildEmptyBalances,
  computeWalletBalances,
  getBalanceForCurrency,
  isWalletEmpty,
  assertSufficientBalance
}
