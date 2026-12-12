const { Op } = require('sequelize')
const { Category, Movement, SentNotification } = require('../models')
const { resetExchangeRateCache } = require('../services/exchangeRate')
const pushService = require('../services/push')
const notificationsService = require('../services/notifications')

const req = { user: { idUser: 7 } }
const expenseCategories = [{ id: 1, name: 'Comida' }, { id: 2, name: 'Ocio' }]

const stubRates = () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1000 }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1100 }) }))
}

// Movement.findAll is read three ways: expenses of the current month, expenses of
// the last month and incomes. Tell them apart by what each call asks for.
function stubMovements ({ current = [], last = [], lastIncomes = [], currentIncomes = [], pending = 0 } = {}) {
  const findAll = vi.spyOn(Movement, 'findAll').mockImplementation(async (options) => {
    const isIncomeRead = Boolean(options.include)
    const [start] = options.where.date[Op.between]
    const month = new Date(start).getMonth()
    const currentMonth = new Date().getMonth()
    if (isIncomeRead) return month === currentMonth ? currentIncomes : lastIncomes
    return month === currentMonth ? current : last
  })
  vi.spyOn(Movement, 'count').mockResolvedValue(pending)
  return findAll
}

describe('notifications service', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    resetExchangeRateCache()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0))
    vi.spyOn(Category, 'findAll').mockResolvedValue(expenseCategories)
    vi.spyOn(Movement, 'sum').mockResolvedValue(0)
    vi.spyOn(SentNotification, 'findOne').mockResolvedValue(null)
    vi.spyOn(SentNotification, 'create').mockResolvedValue({})
    vi.spyOn(pushService, 'sendPushNotification').mockResolvedValue({})
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('runs a fixed number of queries however many categories there are', async () => {
    stubRates()
    const many = Array.from({ length: 12 }, (_, index) => ({ id: index + 1, name: `Cat ${index + 1}` }))
    Category.findAll.mockResolvedValue(many)
    const findAll = stubMovements()

    await notificationsService.getNotifications(req)

    expect(Movement.sum).not.toHaveBeenCalled()
    expect(findAll.mock.calls.length).toBeLessThanOrEqual(4)
  })

  it('alerts when a category grows more than 30 percent against last month, with every currency in ARS', async () => {
    stubRates()
    stubMovements({
      current: [{ amount: 20000, currencyCode: 'ARS', idCategory: 1 }],
      last: [{ amount: 10, currencyCode: 'USD', idCategory: 1 }]
    })

    const notifications = await notificationsService.getNotifications(req)

    expect(notifications).toEqual([
      expect.objectContaining({
        type: 'alert',
        category: 'budget_alert',
        identifier: 'budget_alert_1_2026-12',
        message: 'Tu gasto en Comida aumentó 100% respecto al mes anterior.'
      })
    ])
  })

  it('does not alert when the increase is 30 percent or less', async () => {
    stubRates()
    stubMovements({
      current: [{ amount: 130, currencyCode: 'ARS', idCategory: 1 }],
      last: [{ amount: 100, currencyCode: 'ARS', idCategory: 1 }]
    })

    expect(await notificationsService.getNotifications(req)).toEqual([])
  })

  it('skips the spending alerts, not the whole call, when the exchange rates are unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    stubMovements({
      current: [{ amount: 500, currencyCode: 'ARS', idCategory: 1 }],
      last: [{ amount: 100, currencyCode: 'ARS', idCategory: 1 }],
      pending: 2
    })

    const notifications = await notificationsService.getNotifications(req)

    expect(notifications.map((item) => item.category)).toEqual(['pending_movements'])
  })

  it('warns about a recurring income that has not arrived this month', async () => {
    stubRates()
    stubMovements({
      lastIncomes: [{ id: 9, amount: 500, idCategory: 3, date: new Date(2026, 10, 5), Category: { name: 'Sueldo' } }]
    })

    const notifications = await notificationsService.getNotifications(req)

    expect(notifications).toEqual([
      expect.objectContaining({
        type: 'warning',
        category: 'missing_income',
        identifier: 'missing_income_9_2026-12',
        message: 'Hay un ingreso de $500 (Sueldo) que solías registrar el día 5 y este mes no está.'
      })
    ])
  })

  it('does not warn when this month already has the same amount in the same category', async () => {
    stubRates()
    stubMovements({
      lastIncomes: [{ id: 9, amount: '500.00', idCategory: 3, date: new Date(2026, 10, 5), Category: { name: 'Sueldo' } }],
      currentIncomes: [{ amount: 500, idCategory: 3 }]
    })

    expect(await notificationsService.getNotifications(req)).toEqual([])
  })

  it('counts every pending text the app stores, not only "Pendiente"', async () => {
    stubRates()
    stubMovements({ pending: 3 })

    const notifications = await notificationsService.getNotifications(req)

    const where = Movement.count.mock.calls[0][0].where
    expect(where.status).toBeUndefined()
    expect(notifications).toEqual([
      expect.objectContaining({ category: 'pending_movements', identifier: 'pending_movements_2026-12-20' })
    ])
  })

  it('only reads: it never sends a push or stores a sent mark', async () => {
    stubRates()
    stubMovements({
      current: [{ amount: 500, currencyCode: 'ARS', idCategory: 1 }],
      last: [{ amount: 100, currencyCode: 'ARS', idCategory: 1 }]
    })
    const send = vi.spyOn(pushService, 'sendPushNotification').mockResolvedValue({})
    const create = vi.spyOn(SentNotification, 'create').mockResolvedValue({})

    await notificationsService.getNotifications(req)

    expect(send).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
  })
})

describe('dispatching notifications', () => {
  const alertRows = {
    current: [{ amount: 500, currencyCode: 'ARS', idCategory: 1 }],
    last: [{ amount: 100, currencyCode: 'ARS', idCategory: 1 }]
  }

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    resetExchangeRateCache()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0))
    vi.spyOn(Category, 'findAll').mockResolvedValue(expenseCategories)
    stubRates()
    stubMovements(alertRows)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('claims the notification before sending the push, so a concurrent run cannot repeat it', async () => {
    vi.spyOn(SentNotification, 'findOne').mockResolvedValue(null)
    const create = vi.spyOn(SentNotification, 'create').mockResolvedValue({})
    const send = vi.spyOn(pushService, 'sendPushNotification').mockResolvedValue({})

    const result = await notificationsService.dispatchNotifications(req)

    expect(result).toEqual({ sent: 1 })
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ idUser: 7, identifier: 'budget_alert_1_2026-12' }))
    expect(create.mock.invocationCallOrder[0]).toBeLessThan(send.mock.invocationCallOrder[0])
  })

  it('does not send what was already sent', async () => {
    vi.spyOn(SentNotification, 'findOne').mockResolvedValue({ id: 1 })
    const create = vi.spyOn(SentNotification, 'create').mockResolvedValue({})
    const send = vi.spyOn(pushService, 'sendPushNotification').mockResolvedValue({})

    const result = await notificationsService.dispatchNotifications(req)

    expect(result).toEqual({ sent: 0 })
    expect(create).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
  })

  it('does not send when another run claimed it first', async () => {
    vi.spyOn(SentNotification, 'findOne').mockResolvedValue(null)
    const duplicate = Object.assign(new Error('duplicate'), { name: 'SequelizeUniqueConstraintError' })
    vi.spyOn(SentNotification, 'create').mockRejectedValue(duplicate)
    const send = vi.spyOn(pushService, 'sendPushNotification').mockResolvedValue({})

    const result = await notificationsService.dispatchNotifications(req)

    expect(result).toEqual({ sent: 0 })
    expect(send).not.toHaveBeenCalled()
  })
})
