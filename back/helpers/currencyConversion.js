const roundToTwoDecimals = (value) => parseFloat(Number(value).toFixed(2))

const convertAmountToArs = (amount, currencyCode, rates) => {
  const numericAmount = Number(amount)
  if (currencyCode === 'ARS') {
    return roundToTwoDecimals(numericAmount)
  }
  const rate = rates[currencyCode]
  if (rate == null) {
    throw new Error('Cotización no disponible para la moneda.')
  }
  return roundToTwoDecimals(numericAmount * rate)
}

const sumMovementsInArs = (movements, rates) => {
  const total = movements.reduce((acc, movement) => {
    return acc + convertAmountToArs(movement.amount, movement.currencyCode || 'ARS', rates)
  }, 0)
  return roundToTwoDecimals(total)
}

module.exports = {
  roundToTwoDecimals,
  convertAmountToArs,
  sumMovementsInArs
}
