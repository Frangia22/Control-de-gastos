const { getExchangeRates } = require('../services/exchangeRate')
const {
  buildConvertedAggregate,
  buildUnavailableAggregate
} = require('../helpers/movementAggregates')

const getRatesForConversion = async () => {
  try {
    const ratesData = await getExchangeRates()
    return {
      ok: true,
      rates: { USD: ratesData.USD, EUR: ratesData.EUR },
      exchangeRates: ratesData
    }
  } catch {
    return { ok: false, rates: null, exchangeRates: null }
  }
}

const convertMovementsAggregate = async (movements) => {
  const ratesResult = await getRatesForConversion()
  if (!ratesResult.ok) {
    return buildUnavailableAggregate()
  }
  return {
    ...buildConvertedAggregate(movements, ratesResult.rates),
    exchangeRates: {
      USD: ratesResult.exchangeRates.USD,
      EUR: ratesResult.exchangeRates.EUR,
      cachedAt: ratesResult.exchangeRates.cachedAt,
      expiresAt: ratesResult.exchangeRates.expiresAt,
      source: ratesResult.exchangeRates.source
    }
  }
}

module.exports = {
  getRatesForConversion,
  convertMovementsAggregate
}
