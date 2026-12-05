const { Op } = require('sequelize')
const { Movement, Category, WayToPay, Budget, WalletTransaction, UserWallet } = require('../models')
const savingsService = require('../services/savings')
const conversionContext = require('../helpers/conversionContext')
const { PAID_VALUES, PENDING_VALUES } = require('../helpers/movementStatus')

const mockReq = { mcpUser: { idUser: 7 } }

describe('mcpReads', () => {
  let mcpReads

  beforeEach(() => {
    vi.resetModules()
    mcpReads = require('../services/mcpReads')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('listMovements limita a 20 y marca truncated', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Movement, 'count').mockResolvedValue(25)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([
      {
        idMovementType: 2,
        amount: 100,
        currencyCode: 'ARS',
        date: new Date('2026-08-01'),
        detail: 'Test',
        Category: { name: 'Comida' }
      }
    ])

    const result = await mcpReads.listMovements(mockReq)
    expect(result.items).toHaveLength(1)
    expect(result.truncated).toBe(true)
    expect(result.items[0]).toMatchObject({
      type: 'expense',
      amount: 100,
      currencyCode: 'ARS',
      categoryName: 'Comida',
      detail: 'Test'
    })
    expect(Movement.findAll).toHaveBeenCalledWith(expect.objectContaining({
      order: [['date', 'DESC'], ['id', 'DESC']],
      limit: 20
    }))
  })

  it('listMovements vacío devuelve mensaje informativo', async () => {
    vi.spyOn(Movement, 'count').mockResolvedValue(0)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    const result = await mcpReads.listMovements(mockReq)
    expect(result.items).toEqual([])
    expect(result.message).toMatch(/No hay movimientos/)
  })

  it('getMonthlySummary de noviembre no incluye otros meses', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-03T12:00:00.000Z'))
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    const result = await mcpReads.getMonthlySummary(mockReq, { month: 11, year: 2026 })

    expect(result.period).toMatchObject({ year: 2026, month: 11 })
    expect(result.totalsArs).toEqual({ income: 0, expense: 0, balance: 0 })
    const range = Movement.findAll.mock.calls[0][0].where.date[Op.between]
    expect(range[0].toISOString()).toBe('2026-11-01T00:00:00.000Z')
    expect(range[1].toISOString()).toBe('2026-11-30T23:59:59.999Z')
    vi.useRealTimers()
  })

  it('getMonthlySummary rechaza un mes futuro sin consultar movimientos', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-03T12:00:00.000Z'))
    const findAll = vi.spyOn(Movement, 'findAll')

    const result = await mcpReads.getMonthlySummary(mockReq, { month: 1, year: 2027 })

    expect(result.error).toBe('INVALID_PERIOD')
    expect(result.message).toMatch(/no está disponible/)
    expect(findAll).not.toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('getMonthlySummary exitoso incluye totales y nota UTC', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([
      {
        amount: 1000,
        currencyCode: 'ARS',
        idMovementType: 1,
        Category: { name: 'Sueldo' }
      },
      {
        amount: 200,
        currencyCode: 'ARS',
        idMovementType: 2,
        Category: { name: 'Comida' }
      }
    ])

    const result = await mcpReads.getMonthlySummary(mockReq)
    expect(result.totalsArs).toMatchObject({
      income: expect.any(Number),
      expense: expect.any(Number),
      balance: expect.any(Number)
    })
    expect(result.period.timezone).toBe('UTC')
    expect(result.message).toMatch(/UTC/)
  })

  it('getMonthlySummary falla sin cotización', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: false })
    const result = await mcpReads.getMonthlySummary(mockReq)
    expect(result.error).toBe('CONVERSION_UNAVAILABLE')
    expect(result.totalsArs).toBeUndefined()
  })

  it('getSavingsTotal ignora preferencia dashboard', async () => {
    vi.spyOn(savingsService, 'getSavingsTotal').mockResolvedValue({
      conversionStatus: 'ok',
      savingsTotalArs: 0,
      walletsCount: 0
    })

    const result = await mcpReads.getSavingsTotalMcp(mockReq)
    expect(result.savingsTotalArs).toBe(0)
    expect(result.conversionStatus).toBe('ok')
  })

  it('getSavingsTotal informa conversión no disponible', async () => {
    vi.spyOn(savingsService, 'getSavingsTotal').mockResolvedValue({
      conversionStatus: 'unavailable',
      conversionMessage: 'Sin cotización',
      walletsCount: 1
    })

    const result = await mcpReads.getSavingsTotalMcp(mockReq)
    expect(result.savingsTotalArs).toBeNull()
    expect(result.conversionStatus).toBe('unavailable')
    expect(result.message).toMatch(/cotización|convertir/i)
  })

  it('listMovements filtra por tipo y no mezcla usuarios', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Movement, 'count').mockResolvedValue(1)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([
      { idMovementType: 2, amount: 80, currencyCode: 'ARS', date: new Date('2026-11-02'), detail: 'Café', Category: { name: 'Comida' } }
    ])

    const result = await mcpReads.listMovements(mockReq, { type: 'expense', from: '2026-11-01', to: '2026-11-30', limit: 500 })

    expect(Movement.count).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ idUser: 7, idMovementType: 2 })
    }))
    expect(Movement.findAll).toHaveBeenCalledWith(expect.objectContaining({ limit: 100 }))
    expect(result.totalCount).toBe(1)
    expect(result.items[0].type).toBe('expense')
  })

  it('listMovements avisa cuando la categoría no existe', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 1, name: 'Comida' }])
    const count = vi.spyOn(Movement, 'count')

    const result = await mcpReads.listMovements(mockReq, { categoryName: 'Viajes' })

    expect(result.items).toEqual([])
    expect(result.totalsArs).toEqual({ income: 0, expense: 0 })
    expect(result.message).toMatch(/Viajes/)
    expect(count).not.toHaveBeenCalled()
  })

  it('listMovements pone id primero y conserva el resto de los campos', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: false })
    vi.spyOn(Movement, 'count').mockResolvedValue(1)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([{
      id: 42,
      idMovementType: 2,
      amount: 15000,
      currencyCode: 'ARS',
      date: new Date('2026-12-03T00:00:00.000Z'),
      detail: 'Luz',
      status: false,
      reference: null,
      notes: null,
      Category: { name: 'Servicios' }
    }])

    const result = await mcpReads.listMovements(mockReq)

    expect(Object.keys(result.items[0])).toEqual([
      'id',
      'type',
      'amount',
      'currencyCode',
      'categoryName',
      'date',
      'detail',
      'status',
      'reference',
      'notes'
    ])
    expect(result.items[0].id).toBe(42)
  })

  it('listMovements con status false devuelve solo pendientes', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: false })
    vi.spyOn(Movement, 'count').mockResolvedValue(1)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    await mcpReads.listMovements(mockReq, { status: false })

    for (const spy of [Movement.count, Movement.findAll]) {
      const { where } = spy.mock.calls[0][0]
      expect(where.idUser).toBe(7)
      expect(where.status).toBeUndefined()
      expect(where[Op.and]).toHaveLength(1)
      expect(where[Op.and][0].logic[Op.in]).toEqual(PENDING_VALUES)
    }
  })

  it('listMovements informa status como booleano aunque la base guarde texto', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: false })
    vi.spyOn(Movement, 'count').mockResolvedValue(4)
    const row = (id, status) => ({ id, idMovementType: 2, amount: 1, currencyCode: 'ARS', date: new Date('2026-12-03'), detail: 'x', status, Category: { name: 'c' } })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([row(1, 'Pagado'), row(2, 'Pendiente'), row(3, 'No pagado'), row(4, null)])

    const result = await mcpReads.listMovements(mockReq)

    expect(result.items.map((item) => item.status)).toEqual([true, false, false, null])
  })

  it('listMovements rechaza una moneda inválida sin consultar movimientos', async () => {
    const count = vi.spyOn(Movement, 'count')

    const result = await mcpReads.listMovements(mockReq, { currencyCode: 'BTC' })

    expect(result.error).toBe('INVALID_CURRENCY')
    expect(result.message).toMatch(/moneda/i)
    expect(count).not.toHaveBeenCalled()
  })

  it('listMovements aplica currencyCode al total del filtro', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Movement, 'count').mockResolvedValue(1)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([{
      id: 7,
      idMovementType: 2,
      amount: 10,
      currencyCode: 'USD',
      date: new Date('2026-12-03'),
      detail: 'Libro',
      status: true,
      Category: { name: 'Comida' }
    }])

    const result = await mcpReads.listMovements(mockReq, { currencyCode: 'USD', status: true })

    const { where } = Movement.count.mock.calls[0][0]
    expect(where).toMatchObject({ idUser: 7, currencyCode: 'USD' })
    expect(where[Op.and][0].logic[Op.in]).toEqual(PAID_VALUES)
    expect(result.totalCount).toBe(1)
    expect(result.totalsArs.expense).toBe(10000)
  })

  it('listCategories devuelve solo el tipo pedido', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 2, name: 'Comida', type: 'expense' }])
    const result = await mcpReads.listCategories(mockReq, { type: 'expense' })
    expect(Category.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { type: 'expense' }
    }))
    expect(result.items).toHaveLength(1)
  })

  it('listWaysToPay devuelve solo medios activos', async () => {
    vi.spyOn(WayToPay, 'findAll').mockResolvedValue([{ id: 1, name: 'Efectivo' }])
    const result = await mcpReads.listWaysToPay(mockReq)
    expect(WayToPay.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { status: true }
    }))
    expect(result.items[0].name).toBe('Efectivo')
  })

  it('listWallets no incluye el id de usuario', async () => {
    vi.spyOn(savingsService, 'listWallets').mockResolvedValue([
      { id: 3, idUser: 7, name: 'Reserva', balances: [{ currencyCode: 'ARS', amount: 10 }] }
    ])
    const result = await mcpReads.listWallets(mockReq)
    expect(result.items[0]).toEqual({
      id: 3,
      name: 'Reserva',
      balances: [{ currencyCode: 'ARS', amount: 10 }]
    })
  })

  it('getYearSummary sin movimientos devuelve 12 meses en cero', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-03T12:00:00.000Z'))
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    const result = await mcpReads.getYearSummary(mockReq, { year: 2026 })

    expect(result.months).toHaveLength(12)
    expect(result.totalsArs).toEqual({ income: 0, expense: 0, balance: 0 })
    vi.useRealTimers()
  })

  it('getBudgetStatus marca 100% cuando lo gastado iguala el presupuesto', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-03T12:00:00.000Z'))
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Budget, 'findAll').mockResolvedValue([
      { idCategory: 4, amount: 100, Category: { name: 'Comida' } }
    ])
    vi.spyOn(Movement, 'findAll').mockResolvedValue([
      { idCategory: 4, amount: 100, currencyCode: 'ARS' }
    ])

    const result = await mcpReads.getBudgetStatus(mockReq, { month: 11, year: 2026 })

    expect(result.budgets[0]).toMatchObject({
      categoryName: 'Comida',
      spentArs: 100,
      percentage: 100,
      remainingArs: 0
    })
    const range = Movement.findAll.mock.calls[0][0].where.date[Op.between]
    expect(range[0].toISOString()).toBe('2026-11-01T00:00:00.000Z')
    vi.useRealTimers()
  })

  it('getCategoryBreakdown de un mes coincide con getMonthlySummary', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-04T12:00:00.000Z'))
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({
      ok: true,
      rates: { ARS: 1, USD: 1000, EUR: 1100 }
    })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([
      { amount: 80000, currencyCode: 'ARS', idMovementType: 2, Category: { name: 'Comida' } },
      { amount: 70000, currencyCode: 'ARS', idMovementType: 2, Category: { name: 'Servicios' } }
    ])

    const monthly = await mcpReads.getMonthlySummary(mockReq, { month: 11, year: 2026 })
    const breakdown = await mcpReads.getCategoryBreakdown(mockReq, { from: '2026-11-01', to: '2026-11-30' })
    const percentageSum = breakdown.items.reduce((sum, item) => sum + item.percentage, 0)

    expect(breakdown.totalsArs.amount).toBe(monthly.totalsArs.expense)
    expect(percentageSum).toBeGreaterThan(99.9)
    expect(percentageSum).toBeLessThan(100.1)
    expect(breakdown.items.map((item) => item.categoryName)).toEqual(['Comida', 'Servicios'])
    const range = Movement.findAll.mock.calls.at(-1)[0].where.date[Op.between]
    expect(range[0].toISOString()).toBe('2026-11-01T00:00:00.000Z')
    expect(range[1].toISOString()).toBe('2026-11-30T23:59:59.999Z')
    expect(Movement.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ idUser: 7, idMovementType: 2 })
    }))
    vi.useRealTimers()
  })

  it('getCategoryBreakdown incluye todo el día cuando to no trae hora', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-04T12:00:00.000Z'))
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: true, rates: { ARS: 1 } })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    await mcpReads.getCategoryBreakdown(mockReq, { to: '2026-12-03' })

    const range = Movement.findAll.mock.calls[0][0].where.date[Op.between]
    expect(range[0].toISOString()).toBe('2026-12-01T00:00:00.000Z')
    expect(range[1].toISOString()).toBe('2026-12-03T23:59:59.999Z')
    vi.useRealTimers()
  })

  it('getCategoryBreakdown no consulta movimientos si el rango es inválido', async () => {
    const findAll = vi.spyOn(Movement, 'findAll')

    const reversed = await mcpReads.getCategoryBreakdown(mockReq, { from: '2026-12-04', to: '2026-12-01' })
    const invalid = await mcpReads.getCategoryBreakdown(mockReq, { from: '2026-02-31', to: '2026-03-01' })
    const tooLong = await mcpReads.getCategoryBreakdown(mockReq, { from: '2025-01-01', to: '2026-01-02' })

    expect(reversed.error).toBe('INVALID_PERIOD')
    expect(reversed.message).toMatch(/no es válido/)
    expect(invalid.message).toMatch(/no es válido/)
    expect(tooLong.message).toMatch(/366/)
    expect(findAll).not.toHaveBeenCalled()
  })

  it('getCategoryBreakdown deja los montos en null si no hay cotización', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: false })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([
      { amount: 10, currencyCode: 'USD', idMovementType: 2, Category: { name: 'Comida' } }
    ])

    const result = await mcpReads.getCategoryBreakdown(mockReq, { from: '2026-11-01', to: '2026-11-30' })

    expect(result.conversionStatus).toBe('unavailable')
    expect(result.items[0].amountArs).toBeNull()
    expect(result.totalsArs.amount).toBeNull()
    expect(result.message).toMatch(/convert/)
  })

  it('listWalletTransactions rechaza una wallet de otro usuario', async () => {
    vi.spyOn(UserWallet, 'findAll').mockResolvedValue([{ id: 9, name: 'Mía' }])
    const result = await mcpReads.listWalletTransactions(mockReq, { walletName: 'Ajena' })
    expect(result.error).toBe('WALLET_NOT_FOUND')
    expect(result.message).toMatch(/Ajena/)
  })

  it('listWalletTransactions devuelve los movimientos de la wallet', async () => {
    vi.spyOn(UserWallet, 'findAll').mockResolvedValue([{ id: 3, name: 'Reserva' }])
    vi.spyOn(WalletTransaction, 'findAll').mockResolvedValue([
      { type: 'withdrawal', amount: 100, currencyCode: 'USD', date: new Date('2026-11-02'), notes: null, UserWallet: { name: 'Reserva' } }
    ])

    const result = await mcpReads.listWalletTransactions(mockReq, { walletName: 'Reserva' })

    expect(WalletTransaction.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { idUser: 7, idUserWallet: 3 },
      limit: 20
    }))
    expect(result.items[0]).toMatchObject({ walletName: 'Reserva', type: 'withdrawal', amount: 100 })
  })
})
