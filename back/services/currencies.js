const { Currency } = require('../models')
const { isValidCurrencyCode, SUPPORTED_CODES } = require('../helpers/currencyValidation')

const getAllCurrencies = async () => {
  const currencies = await Currency.findAll({
    where: { status: true },
    attributes: ['id', 'code', 'name', 'symbol', 'status'],
    order: [['code', 'ASC']]
  })
  return currencies
}

module.exports = {
  getAllCurrencies,
  isValidCurrencyCode,
  SUPPORTED_CODES
}
