const { getExchangeRates, resetExchangeRateCache } = require('../services/exchangeRate')
const { convertMovementsAggregate, getRatesForConversion } = require('../helpers/conversionContext')
const {
  buildConvertedAggregate,
  sumMovementsByTypeInArs
} = require('../helpers/movementAggregates')
const { convertAmountToArs } = require('../helpers/currencyConversion')

const rates = { USD: 1000, EUR: 1100 }

const stubRatesFetch = () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ venta: 1345.5 })
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ venta: 1460.2 })
    }))
}

describe('movements aggregates (conversión ARS)', () => {
  beforeEach(() => {
    resetExchangeRateCache()
    vi.restoreAllMocks()
  })

  it('buildConvertedAggregate suma ingresos y egresos mixtos en ARS', () => {
    const movements = [
      { amount: 100, currencyCode: 'ARS', idMovementType: 1 },
      { amount: 10, currencyCode: 'USD', idMovementType: 2 }
    ]
    const result = buildConvertedAggregate(movements, rates)
    expect(result.conversionStatus).toBe('ok')
    expect(result.income).toBe(100)
    expect(result.expense).toBe(10000)
    expect(result.balance).toBe(-9900)
  })

  it('convertMovementsAggregate incluye exchangeRates cuando cotización disponible', async () => {
    stubRatesFetch()

    const result = await convertMovementsAggregate([
      { amount: 50, currencyCode: 'USD', idMovementType: 1 }
    ])

    expect(result.conversionStatus).toBe('ok')
    expect(result.income).toBe(67275)
    expect(result.exchangeRates.USD).toBe(1345.5)
    expect(result.exchangeRates.source).toBe('dolarapi')
  })

  it('convertMovementsAggregate devuelve unavailable si fallan las APIs', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))

    const result = await convertMovementsAggregate([
      { amount: 100, currencyCode: 'ARS', idMovementType: 1 }
    ])

    expect(result.conversionStatus).toBe('unavailable')
    expect(result.conversionMessage).toMatch(/totales convertidos/i)
    expect(result.balance).toBeNull()
  })

  it('getRatesForConversion propaga ok:false ante fallo de cotización', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))

    const result = await getRatesForConversion()
    expect(result.ok).toBe(false)
  })

  it('sumMovementsByTypeInArs calcula total mensual por tipo', () => {
    const movements = [
      { amount: 20000, currencyCode: 'ARS', idMovementType: 2 },
      { amount: 100, currencyCode: 'USD', idMovementType: 2 }
    ]
    const spent = sumMovementsByTypeInArs(movements, rates, 2)
    expect(spent).toBe(120000)
  })

  it('consumo de presupuesto compara egresos convertidos contra tope ARS', () => {
    const budgetLimitArs = 50000
    const categoryExpenses = [
      { amount: 20000, currencyCode: 'ARS', idCategory: 1 },
      { amount: 100, currencyCode: 'USD', idCategory: 1 }
    ]
    const spent = categoryExpenses.reduce((total, expense) => {
      return total + convertAmountToArs(expense.amount, expense.currencyCode, rates)
    }, 0)

    expect(spent).toBe(120000)
    expect(spent > budgetLimitArs).toBe(true)
  })

  it('getExchangeRates mock vía fetch alimenta convertMovementsAggregate', async () => {
    stubRatesFetch()
    const ratesData = await getExchangeRates()
    const aggregate = buildConvertedAggregate(
      [{ amount: 10, currencyCode: 'USD', idMovementType: 2 }],
      { USD: ratesData.USD, EUR: ratesData.EUR }
    )
    expect(aggregate.expense).toBe(13455)
  })
})
