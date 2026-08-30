const { Movement } = require('../models')
const savingsService = require('../services/savings')
const conversionContext = require('../helpers/conversionContext')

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

  it('getMonthlySummary rechaza mes fuera del MVP', async () => {
    const result = await mcpReads.getMonthlySummary(mockReq, { month: 1, year: 2025 })
    expect(result.error).toBe('OUT_OF_SCOPE')
    expect(result.message).toMatch(/UTC/)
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
})
