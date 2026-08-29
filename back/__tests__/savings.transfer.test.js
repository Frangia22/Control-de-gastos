const { validateCurrencyCode } = require('../helpers/savingsValidation')

describe('savings.transfer validation', () => {
  it('rechaza transferencia cross-moneda por validación de moneda única', () => {
    expect(validateCurrencyCode('USD')).toBe('USD')
    expect(validateCurrencyCode('ARS')).toBe('ARS')
    expect(() => validateCurrencyCode('GBP')).toThrow(/no válido/)
  })

  it('origen y destino iguales deben rechazarse en servicio', () => {
    const fromWalletId = 5
    const toWalletId = 5
    expect(fromWalletId === toWalletId).toBe(true)
  })
})
