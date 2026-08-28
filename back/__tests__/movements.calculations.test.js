const {
  calculateSavingsPercentage,
  calculatePercentageChange
} = require('../helpers/movementCalculations')

describe('calculateSavingsPercentage', () => {
  it('calcula ahorro normal', () => {
    expect(calculateSavingsPercentage(100000, 70000)).toBe('30.0')
  })

  it('devuelve 0 sin ingresos', () => {
    expect(calculateSavingsPercentage(0, 5000)).toBe('0')
  })

  it('devuelve negativo cuando gasto supera ingreso', () => {
    expect(calculateSavingsPercentage(50000, 80000)).toBe('-60.0')
  })
})

describe('calculatePercentageChange', () => {
  it('calcula crecimiento', () => {
    expect(calculatePercentageChange(120, 100)).toBe('20.0')
  })

  it('devuelve 100 cuando anterior es cero y actual no', () => {
    expect(calculatePercentageChange(50, 0)).toBe('100')
  })

  it('devuelve 0 sin cambio', () => {
    expect(calculatePercentageChange(0, 0)).toBe('0')
  })

  it('usa valor absoluto del denominador cuando se indica', () => {
    expect(calculatePercentageChange(150, -100, { useAbsDenominator: true })).toBe('250.0')
  })
})
