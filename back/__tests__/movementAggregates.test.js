const {
  aggregateByCurrency,
  buildConvertedAggregate,
  buildUnavailableAggregate,
  sumMovementsByTypeInArs
} = require('../helpers/movementAggregates')

describe('movementAggregates', () => {
  it('agrega totales por moneda sin convertir', () => {
    const movements = [
      { amount: 1000, currencyCode: 'ARS', idMovementType: 1 },
      { amount: 50, currencyCode: 'USD', idMovementType: 2 },
      { amount: 20, currencyCode: 'EUR', idMovementType: 2 }
    ]
    const result = aggregateByCurrency(movements)
    expect(result.ARS.income).toBe(1000)
    expect(result.USD.expense).toBe(50)
    expect(result.EUR.expense).toBe(20)
    expect(result.ARS.expense).toBe(0)
  })

  it('mes vacío devuelve 0 por moneda', () => {
    const result = aggregateByCurrency([])
    expect(result.ARS).toEqual({ income: 0, expense: 0 })
    expect(result.USD).toEqual({ income: 0, expense: 0 })
    expect(result.EUR).toEqual({ income: 0, expense: 0 })
  })

  it('buildConvertedAggregate suma ingresos y egresos en ARS', () => {
    const movements = [
      { amount: 100, currencyCode: 'ARS', idMovementType: 1 },
      { amount: 10, currencyCode: 'USD', idMovementType: 2 }
    ]
    const result = buildConvertedAggregate(movements, { USD: 1000, EUR: 1100 })
    expect(result.conversionStatus).toBe('ok')
    expect(result.income).toBe(100)
    expect(result.expense).toBe(10000)
    expect(result.balance).toBe(-9900)
  })

  it('buildUnavailableAggregate no expone totales convertidos', () => {
    const result = buildUnavailableAggregate()
    expect(result.conversionStatus).toBe('unavailable')
    expect(result.balance).toBeNull()
  })

  it('sumMovementsByTypeInArs filtra por tipo', () => {
    const movements = [
      { amount: 100, currencyCode: 'ARS', idMovementType: 1 },
      { amount: 200, currencyCode: 'ARS', idMovementType: 2 }
    ]
    expect(sumMovementsByTypeInArs(movements, { USD: 1, EUR: 1 }, 1)).toBe(100)
    expect(sumMovementsByTypeInArs(movements, { USD: 1, EUR: 1 }, 2)).toBe(200)
  })
})
