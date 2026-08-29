const { aggregateByCurrency, buildEmptyCurrencyTotals } = require('../helpers/movementAggregates')

describe('movements history RF-6b (por moneda, sin ARS unificado)', () => {
  it('mes con USD y ARS devuelve totales separados por moneda', () => {
    const movements = [
      { amount: 850000, currencyCode: 'ARS', idMovementType: 1 },
      { amount: 30, currencyCode: 'USD', idMovementType: 2 }
    ]

    const byCurrency = aggregateByCurrency(movements)

    expect(byCurrency.ARS).toEqual({ income: 850000, expense: 0 })
    expect(byCurrency.USD).toEqual({ income: 0, expense: 30 })
    expect(byCurrency.EUR).toEqual({ income: 0, expense: 0 })
  })

  it('mes sin movimientos devuelve 0 por cada moneda', () => {
    const byCurrency = aggregateByCurrency([])
    expect(byCurrency).toEqual(buildEmptyCurrencyTotals())
  })

  it('no produce un total ARS unificado (solo desglose por moneda)', () => {
    const movements = [
      { amount: 100, currencyCode: 'ARS', idMovementType: 1 },
      { amount: 10, currencyCode: 'USD', idMovementType: 1 }
    ]
    const byCurrency = aggregateByCurrency(movements)

    expect(byCurrency).toHaveProperty('ARS')
    expect(byCurrency).toHaveProperty('USD')
    expect(byCurrency).toHaveProperty('EUR')
    expect(byCurrency).not.toHaveProperty('totalArs')
    expect(byCurrency.ARS.income + byCurrency.USD.income).toBe(110)
  })

  it('formato mensual esperado por la API history-movements', () => {
    const monthMovements = [
      { amount: 500, currencyCode: 'EUR', idMovementType: 2 }
    ]
    const monthEntry = {
      Mes: 'Agosto',
      year: 2026,
      byCurrency: aggregateByCurrency(monthMovements)
    }

    expect(monthEntry.byCurrency.EUR.expense).toBe(500)
    expect(monthEntry.byCurrency.ARS.income).toBe(0)
    expect(monthEntry).not.toHaveProperty('Ingresos')
    expect(monthEntry).not.toHaveProperty('Egresos')
  })
})
