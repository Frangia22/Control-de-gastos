const {
  validatePositiveAmount,
  validateWalletName
} = require('../helpers/savingsValidation')

describe('savings validation', () => {
  it('rechaza montos menores o iguales a cero', () => {
    expect(() => validatePositiveAmount(0)).toThrow(/mayor a cero/)
    expect(() => validatePositiveAmount(-10)).toThrow(/mayor a cero/)
    expect(validatePositiveAmount(25)).toBe(25)
  })

  it('rechaza nombres de wallet vacíos', () => {
    expect(() => validateWalletName('   ')).toThrow(/no puede estar vacío/)
    expect(validateWalletName('Lemon')).toBe('Lemon')
  })
})
