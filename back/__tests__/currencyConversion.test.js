const {
  roundToTwoDecimals,
  convertAmountToArs,
  sumMovementsInArs
} = require('../helpers/currencyConversion')

describe('currencyConversion', () => {
  const rates = { USD: 1345.5, EUR: 1460.2 }

  it('ARS sin conversión', () => {
    expect(convertAmountToArs(1000, 'ARS', rates)).toBe(1000)
  })

  it('USD redondea a 2 decimales por movimiento', () => {
    expect(convertAmountToArs(10.333, 'USD', rates)).toBe(13903.05)
  })

  it('suma agregada mixta ARS + USD', () => {
    const movements = [
      { amount: 100, currencyCode: 'ARS' },
      { amount: 10, currencyCode: 'USD' }
    ]
    expect(sumMovementsInArs(movements, rates)).toBe(13555)
  })

  it('roundToTwoDecimals redondea correctamente', () => {
    expect(roundToTwoDecimals(1.006)).toBe(1.01)
    expect(roundToTwoDecimals(1.004)).toBe(1)
  })

  it('lanza error si falta cotización de moneda', () => {
    expect(() => convertAmountToArs(10, 'USD', {})).toThrow(/cotización/i)
  })
})
