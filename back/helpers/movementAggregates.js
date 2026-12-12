const { sumMovementsInArs, convertAmountToArs } = require('./currencyConversion')
const { SUPPORTED_CODES } = require('./currencyValidation')

const buildEmptyCurrencyTotals = () => {
  return SUPPORTED_CODES.reduce((acc, code) => {
    acc[code] = { income: 0, expense: 0 }
    return acc
  }, {})
}

const aggregateByCurrency = (movements) => {
  const totals = buildEmptyCurrencyTotals()
  movements.forEach((movement) => {
    const code = movement.currencyCode || 'ARS'
    if (!totals[code]) return
    const bucket = movement.idMovementType === 1 ? 'income' : 'expense'
    totals[code][bucket] += Number(movement.amount) || 0
  })
  return totals
}

const sumMovementsByTypeInArs = (movements, rates, movementType) => {
  const filtered = movements.filter((movement) => movement.idMovementType === movementType)
  return sumMovementsInArs(
    filtered.map((movement) => ({
      amount: movement.amount,
      currencyCode: movement.currencyCode || 'ARS'
    })),
    rates
  )
}

// Adds up the ARS value of each movement under the key keyOf() gives it.
// Keys keep the order in which they first appear.
const groupTotalsInArs = (movements, keyOf, rates) => {
  const totals = {}
  movements.forEach((movement) => {
    const key = keyOf(movement)
    const amountArs = convertAmountToArs(movement.amount, movement.currencyCode || 'ARS', rates)
    totals[key] = (totals[key] || 0) + amountArs
  })
  return totals
}

const buildConvertedAggregate = (movements, rates) => {
  const income = sumMovementsByTypeInArs(movements, rates, 1)
  const expense = sumMovementsByTypeInArs(movements, rates, 2)
  return {
    conversionStatus: 'ok',
    income,
    expense,
    balance: income - expense
  }
}

const buildUnavailableAggregate = (message = 'No se pudieron calcular los totales convertidos.') => ({
  conversionStatus: 'unavailable',
  conversionMessage: message,
  income: null,
  expense: null,
  balance: null
})

module.exports = {
  aggregateByCurrency,
  groupTotalsInArs,
  sumMovementsByTypeInArs,
  buildConvertedAggregate,
  buildUnavailableAggregate,
  buildEmptyCurrencyTotals
}
