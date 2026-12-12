const { Op } = require('sequelize')
const { Movement } = require('../models')
const { resetExchangeRateCache } = require('../services/exchangeRate')
const movementsService = require('../services/movements')
const movementsController = require('../controllers/movements')
const { calculatePercentageChange } = require('../helpers/movementCalculations')
const { groupTotalsInArs } = require('../helpers/movementAggregates')

const stubRates = () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1000 }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1100 }) }))
}

function mockRes () {
  return {
    statusCode: 0,
    body: null,
    status (code) { this.statusCode = code; return this },
    json (payload) { this.body = payload; return this }
  }
}

const current = [
  { amount: 100, currencyCode: 'ARS', idMovementType: 1 },
  { amount: 1, currencyCode: 'USD', idMovementType: 1 },
  { amount: 40, currencyCode: 'ARS', idMovementType: 2 }
]
const previous = [
  { amount: 50, currencyCode: 'ARS', idMovementType: 1 }
]

describe('GET /movements/summary', () => {
  beforeEach(() => {
    resetExchangeRateCache()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('returns income and expense totals, quantities and changes in one response', async () => {
    stubRates()
    vi.spyOn(Movement, 'findAll').mockResolvedValueOnce(current).mockResolvedValueOnce(previous)

    const result = await movementsService.getBalance({ query: {}, user: { idUser: 7 } })

    expect(result.income).toBe(1100)
    expect(result.expense).toBe(40)
    expect(result.balance).toBe(1060)
    expect(result.totals).toEqual({
      income: { amount: 1100, quantity: 2, percentageChange: calculatePercentageChange(1100, 50) },
      expense: { amount: 40, quantity: 1, percentageChange: calculatePercentageChange(40, 0) }
    })
  })

  it('still reports quantities when the exchange rates are unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    vi.spyOn(Movement, 'findAll').mockResolvedValueOnce(current).mockResolvedValueOnce(previous)

    const result = await movementsService.getBalance({ query: {}, user: { idUser: 7 } })

    expect(result.conversionStatus).toBe('unavailable')
    expect(result.totals).toEqual({
      income: { amount: null, quantity: 2, percentageChange: null },
      expense: { amount: null, quantity: 1, percentageChange: null }
    })
  })

  it('summarises the month and year asked for and compares with the previous month', async () => {
    stubRates()
    const findAll = vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    await movementsService.getBalance({ query: { month: '2', year: '2026' }, user: { idUser: 7 } })

    const [currentRange] = findAll.mock.calls[0][0].where.date[Op.between]
    const [previousRange] = findAll.mock.calls[1][0].where.date[Op.between]
    expect(currentRange).toEqual(new Date(2026, 1, 1))
    expect(previousRange).toEqual(new Date(2026, 0, 1))
  })

  it('rejects a month or year that is not valid', async () => {
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    await expect(movementsService.getBalance({ query: { month: '13', year: '2026' }, user: { idUser: 7 } }))
      .rejects.toMatchObject({ statusCode: 400 })
    await expect(movementsService.getBalance({ query: { month: '2' }, user: { idUser: 7 } }))
      .rejects.toMatchObject({ statusCode: 400 })
  })

  it('answers 400 from the controller for an invalid period and 200 otherwise', async () => {
    stubRates()
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])
    const bad = mockRes()
    const good = mockRes()

    await movementsController.getBalance({ query: { month: '0', year: '2026' }, user: { idUser: 7 } }, bad)
    await movementsController.getBalance({ query: {}, user: { idUser: 7 } }, good)

    expect(bad.statusCode).toBe(400)
    expect(good.statusCode).toBe(200)
  })
})

describe('GET /movements?count=false (latest N)', () => {
  const rows = [{ id: 1, detail: 'Cafe', amount: 5 }]

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('skips the count query and answers only the rows', async () => {
    const countAll = vi.spyOn(Movement, 'findAndCountAll')
    const findAll = vi.spyOn(Movement, 'findAll').mockResolvedValue(rows)

    const result = await movementsService.getAllMovements({
      query: { type: '2', size: '5', count: 'false' },
      user: { idUser: 7 }
    })

    expect(countAll).not.toHaveBeenCalled()
    expect(result).toEqual({ dataRow: rows })
    expect(findAll.mock.calls[0][0].limit).toBe(5)
    expect(findAll.mock.calls[0][0].order).toEqual([['date', 'DESC']])
    expect(findAll.mock.calls[0][0].include).toHaveLength(2)
  })

  it('keeps the paginated response with the count by default', async () => {
    const countAll = vi.spyOn(Movement, 'findAndCountAll').mockResolvedValue({ count: 1, rows })

    const result = await movementsService.getAllMovements({ query: { type: '2' }, user: { idUser: 7 } })

    expect(countAll).toHaveBeenCalledTimes(1)
    expect(result).toMatchObject({ dataRow: rows, totalItems: 1 })
  })

  it('answers 200 with rows from the list controller', async () => {
    vi.spyOn(Movement, 'findAll').mockResolvedValue(rows)
    const res = mockRes()

    await movementsController.getAllMovements({
      query: { type: '1', count: 'false' },
      user: { idUser: 7 }
    }, res)

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ dataRow: rows })
  })
})

describe('groupTotalsInArs', () => {
  it('adds up converted amounts by the key of each movement and keeps first-seen order', () => {
    const movements = [
      { amount: 10, currencyCode: 'ARS', name: 'Comida' },
      { amount: 1, currencyCode: 'USD', name: 'Ocio' },
      { amount: 5, currencyCode: 'ARS', name: 'Comida' },
      { amount: 7, currencyCode: undefined, name: null }
    ]

    const totals = groupTotalsInArs(movements, (movement) => movement.name || 'Sin categoría', { USD: 1000, EUR: 1100 })

    expect(Object.entries(totals)).toEqual([
      ['Comida', 15],
      ['Ocio', 1000],
      ['Sin categoría', 7]
    ])
  })
})
