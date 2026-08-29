const { resolveCurrencyCode, isValidCurrencyCode } = require('../helpers/currencyValidation')

describe('currencyValidation', () => {
  it('acepta ARS, USD y EUR', () => {
    expect(isValidCurrencyCode('ARS')).toBe(true)
    expect(isValidCurrencyCode('USD')).toBe(true)
    expect(isValidCurrencyCode('EUR')).toBe(true)
  })

  it('rechaza códigos fuera del catálogo', () => {
    expect(isValidCurrencyCode('GBP')).toBe(false)
    expect(isValidCurrencyCode('JPY')).toBe(false)
  })

  it('resuelve ARS por defecto', () => {
    expect(resolveCurrencyCode()).toBe('ARS')
    expect(resolveCurrencyCode(null)).toBe('ARS')
  })

  it('persiste moneda válida enviada', () => {
    expect(resolveCurrencyCode('USD')).toBe('USD')
    expect(resolveCurrencyCode('EUR')).toBe('EUR')
  })

  it('lanza error en español para moneda inválida', () => {
    expect(() => resolveCurrencyCode('GBP')).toThrow('Código de moneda no válido.')
  })
})
