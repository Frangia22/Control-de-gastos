const { Op } = require('sequelize')
const { Movement } = require('../models')
const { resetExchangeRateCache } = require('../services/exchangeRate')
const movementsService = require('../services/movements')
const movementsController = require('../controllers/movements')

const fixture = [
  { id: 1, date: '2026-11-02', detail: 'Expensas', amount: 10, currencyCode: 'ARS', status: 'Pendiente', idUser: 7, idMovementType: 2 },
  { id: 2, date: '2026-09-01', detail: 'Alquiler viejo', amount: 20, currencyCode: 'ARS', status: 'No pagado', idUser: 7, idMovementType: 2 },
  { id: 3, date: '2026-10-15', detail: 'Pagado', amount: 30, currencyCode: 'ARS', status: 'Pagado', idUser: 7, idMovementType: 2 },
  { id: 4, date: '2026-08-01', detail: 'Ajeno', amount: 40, currencyCode: 'ARS', status: 'Pendiente', idUser: 99, idMovementType: 2 },
  { id: 5, date: '2026-12-01', detail: 'Ingreso pendiente', amount: 50, currencyCode: 'ARS', status: 'Pendiente', idUser: 7, idMovementType: 1 },
  { id: 6, date: '2026-10-01', detail: 'Alquiler', amount: 80, currencyCode: 'ARS', status: '0', idUser: 7, idMovementType: 2 },
  { id: 7, date: '2026-11-20', detail: 'Pagado por el MCP', amount: 15, currencyCode: 'ARS', status: '1', idUser: 7, idMovementType: 2 },
  { id: 8, date: '2026-07-01', detail: 'Sin estado', amount: 5, currencyCode: 'ARS', status: null, idUser: 7, idMovementType: 2 }
]

function clauseMatches (row, clause) {
  if (clause == null) return true
  if (clause.logic && clause.logic[Op.in]) return clause.logic[Op.in].includes(row.status)
  if (clause[Op.and]) return clause[Op.and].every((part) => clauseMatches(row, part))
  if (clause[Op.or]) return clause[Op.or].some((part) => clauseMatches(row, part))
  if (clause.idMovementType) {
    if (Number(row.idMovementType) !== Number(clause.idMovementType[Op.eq])) return false
  }
  if (clause.idUser && row.idUser !== clause.idUser[Op.eq]) return false
  if (clause.detail && clause.detail[Op.like] != null) {
    const pattern = String(clause.detail[Op.like]).replace(/%/g, '')
    if (!String(row.detail).includes(pattern)) return false
  }
  if (clause.date && clause.date[Op.substring] != null) {
    if (!String(row.date).includes(String(clause.date[Op.substring]))) return false
  }
  return true
}

function rowsMatching (options) {
  const and = options.where[Op.and] || []
  return fixture.filter((row) => and.every((clause) => clauseMatches(row, clause)))
}

function installFindAndCountAll () {
  stubRates()
  vi.spyOn(Movement, 'findAll').mockImplementation(async (options) => rowsMatching(options))
  return vi.spyOn(Movement, 'findAndCountAll').mockImplementation(async (options) => {
    let rows = rowsMatching(options)
    const direction = options.order?.[0]?.[1] || 'DESC'
    rows = [...rows].sort((a, b) => (
      direction === 'ASC' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
    ))
    const offset = options.offset || 0
    const limit = options.limit ?? rows.length
    return { count: rows.length, rows: rows.slice(offset, offset + limit) }
  })
}

function stubRates () {
  resetExchangeRateCache()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ venta: 1000 })
  }))
}

function mockRes () {
  return {
    statusCode: 0,
    body: null,
    status (code) {
      this.statusCode = code
      return this
    },
    json (body) {
      this.body = body
      return this
    }
  }
}

describe('getAllMovements status filter', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    resetExchangeRateCache()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('sin status conserva orden DESC, tipo por defecto y no agrega summary', async () => {
    const find = installFindAndCountAll()
    const result = await movementsService.getAllMovements({
      query: {},
      user: { idUser: 7 }
    })

    const options = find.mock.calls[0][0]
    expect(options.order).toEqual([['date', 'DESC']])
    expect(options.attributes).toEqual(['id', 'date', 'detail', 'amount', 'currencyCode', 'status', 'reference'])
    expect(options.where[Op.and].some((clause) => clause && clause.logic)).toBe(false)
    expect(result.summary).toBeUndefined()
    expect(result.dataRow.map((row) => row.id)).toEqual([5])
    expect(result.totalItems).toBe(1)
  })

  it('con status y sin type aplica el filtro al tipo por defecto 1 (Ingreso), no a egresos', async () => {
    installFindAndCountAll()
    const result = await movementsService.getAllMovements({
      query: { status: 'pending' },
      user: { idUser: 7 }
    })

    expect(result.dataRow.map((row) => row.id)).toEqual([5])
    expect(result.summary.count).toBe(1)
  })

  it('status=pending devuelve solo los pendientes (texto) del usuario, de varios meses, el más antiguo primero', async () => {
    installFindAndCountAll()
    const result = await movementsService.getAllMovements({
      query: { status: 'pending', type: '2' },
      user: { idUser: 7 }
    })

    expect(result.dataRow.map((row) => row.id)).toEqual([2, 6, 1])
    expect(result.dataRow.map((row) => row.status)).toEqual(['No pagado', '0', 'Pendiente'])
    expect(result.dataRow.some((row) => [3, 4, 5, 7, 8].includes(row.id))).toBe(false)
  })

  it('status=paid devuelve solo los pagados (texto o 1) y mantiene el orden DESC', async () => {
    const find = installFindAndCountAll()
    const result = await movementsService.getAllMovements({
      query: { status: 'paid', type: '2' },
      user: { idUser: 7 }
    })

    expect(find.mock.calls[0][0].order).toEqual([['date', 'DESC']])
    expect(result.dataRow.map((row) => row.id)).toEqual([7, 3])
  })

  it('un egreso sin estado no es ni pagado ni pendiente', async () => {
    installFindAndCountAll()
    const pending = await movementsService.getAllMovements({ query: { status: 'pending', type: '2' }, user: { idUser: 7 } })
    const paid = await movementsService.getAllMovements({ query: { status: 'paid', type: '2' }, user: { idUser: 7 } })

    expect(pending.dataRow.some((row) => row.id === 8)).toBe(false)
    expect(paid.dataRow.some((row) => row.id === 8)).toBe(false)
  })

  it('combina status con search, page y size', async () => {
    const find = installFindAndCountAll()
    const result = await movementsService.getAllMovements({
      query: { status: 'pending', type: '2', search: 'Alquiler', page: '0', size: '1' },
      user: { idUser: 7 }
    })

    expect(find.mock.calls[0][0].limit).toBe(1)
    expect(find.mock.calls[0][0].offset).toBe(0)
    expect(result.dataRow.map((row) => row.id)).toEqual([2])
    expect(result.totalItems).toBe(2)
  })

  it('un valor inválido da 400 sin consultar la base', async () => {
    const findAndCountAll = vi.spyOn(Movement, 'findAndCountAll')
    const findAll = vi.spyOn(Movement, 'findAll')
    const res = mockRes()

    await movementsController.getAllMovements({
      query: { status: 'later' },
      user: { idUser: 7 }
    }, res)

    expect(res.statusCode).toBe(400)
    expect(res.body).toEqual({ error: 'Estado inválido. Usá pending o paid.' })
    expect(findAndCountAll).not.toHaveBeenCalled()
    expect(findAll).not.toHaveBeenCalled()
  })

  it('summary.count es el total filtrado aunque size sea 1', async () => {
    installFindAndCountAll()
    stubRates()
    const result = await movementsService.getAllMovements({
      query: { status: 'pending', type: '2', size: '1' },
      user: { idUser: 7 }
    })

    expect(result.dataRow).toHaveLength(1)
    expect(result.summary).toEqual({
      count: 3,
      totalArs: 110,
      oldestDate: '2026-09-01',
      overdueCount: 3,
      conversionStatus: 'ok'
    })
  })

  it('sin cotización summary.totalArs es null y conversionStatus unavailable', async () => {
    const rows = [
      { id: 10, date: '2026-01-02', amount: 100, currencyCode: 'ARS', status: 'Pendiente', idUser: 7, idMovementType: 2 },
      { id: 11, date: '2026-01-03', amount: 10, currencyCode: 'USD', status: 'Pendiente', idUser: 7, idMovementType: 2 }
    ]
    vi.spyOn(Movement, 'findAndCountAll').mockResolvedValue({ count: 2, rows: rows.slice(0, 1) })
    vi.spyOn(Movement, 'findAll').mockResolvedValue(rows)
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))

    const result = await movementsService.getAllMovements({
      query: { status: 'pending', type: '2' },
      user: { idUser: 7 }
    })

    expect(result.summary.count).toBe(2)
    expect(result.summary.totalArs).toBeNull()
    expect(result.summary.conversionStatus).toBe('unavailable')
    expect(result.summary.totalArs).not.toBe(0)
  })

  it('convierte una mezcla de ARS y USD con la misma cotización del agregado', async () => {
    const rows = [
      { id: 10, date: '2026-01-02', amount: 100, currencyCode: 'ARS', status: 'Pendiente', idUser: 7, idMovementType: 2 },
      { id: 11, date: '2026-01-03', amount: 10, currencyCode: 'USD', status: 'Pendiente', idUser: 7, idMovementType: 2 }
    ]
    vi.spyOn(Movement, 'findAndCountAll').mockResolvedValue({ count: 2, rows })
    vi.spyOn(Movement, 'findAll').mockResolvedValue(rows)
    stubRates()

    const result = await movementsService.getAllMovements({
      query: { status: 'pending', type: '2' },
      user: { idUser: 7 }
    })

    expect(result.summary.totalArs).toBe(10100)
    expect(result.summary.conversionStatus).toBe('ok')
  })

  it('overdueCount compara la fecha con hoy en America/Argentina/Buenos_Aires', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-05T02:30:00.000Z'))
    const rows = [
      { id: 1, date: '2026-12-03', amount: 10, currencyCode: 'ARS', status: 'Pendiente', idUser: 7, idMovementType: 2 },
      { id: 2, date: '2026-12-04', amount: 10, currencyCode: 'ARS', status: 'Pendiente', idUser: 7, idMovementType: 2 }
    ]
    vi.spyOn(Movement, 'findAndCountAll').mockResolvedValue({ count: 2, rows })
    vi.spyOn(Movement, 'findAll').mockResolvedValue(rows)
    stubRates()

    const result = await movementsService.getAllMovements({
      query: { status: 'pending', type: '2' },
      user: { idUser: 7 }
    })

    expect(result.summary.overdueCount).toBe(1)
    expect(result.summary.oldestDate).toBe('2026-12-03')
  })

  it('la respuesta vacía con status incluye summary y sin status no lo agrega', async () => {
    vi.spyOn(Movement, 'findAndCountAll').mockResolvedValue({ count: 0, rows: [] })
    const findAll = vi.spyOn(Movement, 'findAll').mockResolvedValue([])
    const pending = mockRes()
    const plain = mockRes()

    await movementsController.getAllMovements({
      query: { status: 'pending', type: '2' },
      user: { idUser: 7 }
    }, pending)
    await movementsController.getAllMovements({
      query: {},
      user: { idUser: 7 }
    }, plain)

    expect(pending.statusCode).toBe(200)
    expect(pending.body).toEqual({
      message: 'there are no movements',
      dataRow: [],
      summary: {
        count: 0,
        totalArs: 0,
        oldestDate: null,
        overdueCount: 0,
        conversionStatus: 'ok'
      }
    })
    expect(plain.statusCode).toBe(200)
    expect(plain.body).toEqual({ message: 'there are no movements', dataRow: [] })
    expect(findAll).toHaveBeenCalledTimes(1)
  })
})
