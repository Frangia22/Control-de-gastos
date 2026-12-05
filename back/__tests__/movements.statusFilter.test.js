const { Op } = require('sequelize')
const { Movement } = require('../models')
const movementsService = require('../services/movements')
const movementsController = require('../controllers/movements')

const fixture = [
  { id: 1, date: '2026-11-02', detail: 'Expensas', amount: 10, currencyCode: 'ARS', status: false, idUser: 7, idMovementType: 2 },
  { id: 2, date: '2026-09-01', detail: 'Alquiler viejo', amount: 20, currencyCode: 'ARS', status: false, idUser: 7, idMovementType: 2 },
  { id: 3, date: '2026-10-15', detail: 'Pagado', amount: 30, currencyCode: 'ARS', status: true, idUser: 7, idMovementType: 2 },
  { id: 4, date: '2026-08-01', detail: 'Ajeno', amount: 40, currencyCode: 'ARS', status: false, idUser: 99, idMovementType: 2 },
  { id: 5, date: '2026-12-01', detail: 'Ingreso pendiente', amount: 50, currencyCode: 'ARS', status: false, idUser: 7, idMovementType: 1 },
  { id: 6, date: '2026-10-01', detail: 'Alquiler', amount: 80, currencyCode: 'ARS', status: false, idUser: 7, idMovementType: 2 }
]

function clauseMatches (row, clause) {
  if (clause == null) return true
  if (Object.prototype.hasOwnProperty.call(clause, 'status') && row.status !== clause.status) return false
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

function installFindAndCountAll () {
  return vi.spyOn(Movement, 'findAndCountAll').mockImplementation(async (options) => {
    const and = options.where[Op.and] || []
    let rows = fixture.filter((row) => and.every((clause) => clauseMatches(row, clause)))
    const direction = options.order?.[0]?.[1] || 'DESC'
    rows = [...rows].sort((a, b) => (
      direction === 'ASC' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
    ))
    const offset = options.offset || 0
    const limit = options.limit ?? rows.length
    return { count: rows.length, rows: rows.slice(offset, offset + limit) }
  })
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
    expect(options.where[Op.and].some((clause) => clause && Object.prototype.hasOwnProperty.call(clause, 'status'))).toBe(false)
    expect(result.summary).toBeUndefined()
    expect(result.dataRow.map((row) => row.id)).toEqual([5])
    expect(result.totalItems).toBe(1)
  })

  it('status=pending devuelve solo status=false del usuario, de varios meses, el más antiguo primero', async () => {
    installFindAndCountAll()
    const result = await movementsService.getAllMovements({
      query: { status: 'pending', type: '2' },
      user: { idUser: 7 }
    })

    expect(result.dataRow.map((row) => row.id)).toEqual([2, 6, 1])
    expect(result.dataRow.every((row) => row.status === false)).toBe(true)
    expect(result.dataRow.some((row) => row.id === 4 || row.id === 3 || row.id === 5)).toBe(false)
  })

  it('status=paid devuelve solo status=true y mantiene el orden DESC', async () => {
    const find = installFindAndCountAll()
    const result = await movementsService.getAllMovements({
      query: { status: 'paid', type: '2' },
      user: { idUser: 7 }
    })

    expect(find.mock.calls[0][0].order).toEqual([['date', 'DESC']])
    expect(result.dataRow.map((row) => row.id)).toEqual([3])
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
})
