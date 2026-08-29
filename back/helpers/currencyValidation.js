const SUPPORTED_CODES = ['ARS', 'USD', 'EUR']

const isValidCurrencyCode = (code) => SUPPORTED_CODES.includes(code)

const resolveCurrencyCode = (code) => {
  const resolved = code || 'ARS'
  if (!isValidCurrencyCode(resolved)) {
    const error = new Error('Código de moneda no válido.')
    error.statusCode = 400
    throw error
  }
  return resolved
}

module.exports = {
  SUPPORTED_CODES,
  isValidCurrencyCode,
  resolveCurrencyCode
}
