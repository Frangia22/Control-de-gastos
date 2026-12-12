const { Op } = require('sequelize')
const { Movement } = require('../models')
const { resetExchangeRateCache } = require('../services/exchangeRate')
const projectionsService = require('../services/projections')

const req = { user: { idUser: 7 } }

const stubRates = () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1000 }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1100 }) }))
}

// The service asks the database for sums grouped by currency and type. Tell the
// two reads apart by their date range: the last three months, or everything.
const stubSums = ({ recent = [], total = [] }) => {
  return vi.spyOn(Movement, 'findAll').mockImplementation(async (options) => {
    const [lowerBound] = options.where.date[Op.between]
    return new Date(lowerBound).getFullYear() < 1990 ? total : recent
  })
}

describe('projections service', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    resetExchangeRateCache()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lets the database add up the movements instead of loading every row', async () => {
    stubRates()
    const findAll = stubSums({})

    await projectionsService.getProjections(req)

    expect(findAll).toHaveBeenCalledTimes(2)
    for (const [options] of findAll.mock.calls) {
      expect(options.group).toEqual(['currencyCode', 'idMovementType'])
      expect(options.raw).toBe(true)
      expect(options.where.idUser).toBe(7)
    }
  })

  it('projects the next three months from the average of the last three, in ARS', async () => {
    stubRates()
    stubSums({
      // Over the last three months: income 3,000 ARS + 3 USD, expense 900 ARS.
      recent: [
        { currencyCode: 'ARS', idMovementType: 1, amount: '3000.00' },
        { currencyCode: 'USD', idMovementType: 1, amount: '3.00' },
        { currencyCode: 'ARS', idMovementType: 2, amount: '900.00' }
      ],
      total: [
        { currencyCode: 'ARS', idMovementType: 1, amount: '10000.00' },
        { currencyCode: 'ARS', idMovementType: 2, amount: '4000.00' }
      ]
    })

    const result = await projectionsService.getProjections(req)

    // average change = (3000 + 3 * 1000 - 900) / 3 = 1700
    expect(result.conversionStatus).toBe('ok')
    expect(result.projections).toEqual([
      { month: 'January 2027', projectedBalance: 7700, averageChange: 1700 },
      { month: 'February 2027', projectedBalance: 9400, averageChange: 1700 },
      { month: 'March 2027', projectedBalance: 11100, averageChange: 1700 }
    ])
  })

  it('answers unavailable, never a made-up number, when the exchange rates are down', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    stubSums({ recent: [{ currencyCode: 'USD', idMovementType: 1, amount: '3.00' }] })

    const result = await projectionsService.getProjections(req)

    expect(result).toMatchObject({ conversionStatus: 'unavailable', projections: [] })
  })

  it('answers unavailable without a user', async () => {
    const findAll = stubSums({})
    const result = await projectionsService.getProjections({ user: {} })
    expect(result).toMatchObject({ conversionStatus: 'unavailable', projections: [] })
    expect(findAll).not.toHaveBeenCalled()
  })
})
