vi.mock('../helpers/conversionContext', () => ({
  getRatesForConversion: vi.fn().mockResolvedValue({ ok: false })
}))

const { Movement, Category, WayToPay } = require('../models')
const { McpPendingOperation } = require('../models')
const { proposeIncome } = require('../mcp/tools/proposeIncome')
const { proposeExpense } = require('../mcp/tools/proposeExpense')
const { confirmWrite } = require('../mcp/tools/confirmWrite')
const movementsService = require('../services/movements')
const mcpReads = require('../services/mcpReads')

const mockReq = { mcpUser: { idUser: 7 } }

describe('mcpTools integration', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-1',
      expiresAt: new Date(Date.now() + 900000)
    })
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 4, name: 'Comida' }])
    vi.spyOn(WayToPay, 'findAll').mockResolvedValue([{ id: 1, name: 'Efectivo' }])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('proposeExpense + confirmWrite persiste movement con sourceChannel mcp', async () => {
    const proposal = await proposeExpense(mockReq, {
      amount: 12000,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo'
    })

    expect(proposal.pendingOperationId).toBe('pending-1')

    const pendingRecord = {
      id: 'pending-1',
      status: 'pending',
      expiresAt: new Date(Date.now() + 900000),
      operationType: 'expense',
      payload: {
        amount: 12000,
        currencyCode: 'ARS',
        idCategory: 4,
        idWayToPay: 1,
        date: new Date().toISOString(),
        idUser: 7
      },
      update: vi.fn().mockResolvedValue(undefined),
      reload: vi.fn()
    }

    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pendingRecord)
    vi.spyOn(movementsService, 'createMovement').mockResolvedValue({ id: 2048 })

    const result = await confirmWrite(mockReq, { pendingOperationId: 'pending-1' })

    expect(result.status).toBe('confirmed')
    expect(movementsService.createMovement).toHaveBeenCalledWith(expect.objectContaining({
      sourceChannel: 'mcp'
    }), 7)
  })

  it('proposeIncome sin status guarda true y no dice pendiente', async () => {
    await proposeIncome(mockReq, {
      amount: 50000,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo'
    })

    expect(McpPendingOperation.create).toHaveBeenCalledWith(expect.objectContaining({
      summaryEs: expect.not.stringMatching(/pendiente/),
      payload: expect.objectContaining({
        status: true,
        reference: null,
        notes: null
      })
    }), expect.any(Object))
  })

  it('proposeExpense con status false recorta reference y notes y avisa pendiente', async () => {
    await proposeExpense(mockReq, {
      amount: 15000,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo',
      status: false,
      reference: '  Factura 0001-123  ',
      notes: '   '
    })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.summaryEs.endsWith('Queda pendiente de pago.')).toBe(true)
    expect(created.payload).toMatchObject({
      status: false,
      reference: 'Factura 0001-123',
      notes: null
    })
  })

  it('proposeIncome acepta reference y notes de hasta 255 caracteres', async () => {
    const reference = 'r'.repeat(200)
    const notes = 'n'.repeat(255)

    await proposeIncome(mockReq, {
      amount: 50000,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo',
      reference,
      notes
    })

    expect(McpPendingOperation.create).toHaveBeenCalledWith(expect.objectContaining({
      payload: expect.objectContaining({ status: true, reference, notes })
    }), expect.any(Object))
  })

  it('rechaza status que no es boolean y no crea pendiente', async () => {
    const result = await proposeExpense(mockReq, {
      amount: 12000,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo',
      status: 'no'
    })

    expect(result.error).toBe('INVALID_MOVEMENT')
    expect(result.message).toMatch(/estado/i)
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('rechaza reference o notes de más de 255 y no crea pendiente', async () => {
    const result = await proposeIncome(mockReq, {
      amount: 50000,
      categoryName: 'Comida',
      wayToPayName: 'Efectivo',
      notes: 'n'.repeat(256)
    })

    expect(result.error).toBe('INVALID_MOVEMENT')
    expect(result.message).toMatch(/notas/i)
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('confirmWrite persiste status false, reference y notes', async () => {
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue({
      id: 'pending-status',
      status: 'pending',
      expiresAt: new Date(Date.now() + 900000),
      operationType: 'expense',
      payload: {
        amount: 15000,
        currencyCode: 'ARS',
        idCategory: 4,
        idWayToPay: 1,
        date: '2026-12-04T12:00:00.000Z',
        detail: 'Servicios',
        idUser: 7,
        status: false,
        reference: 'Factura 0001-123',
        notes: 'Vence el 10'
      },
      update: vi.fn().mockResolvedValue(undefined),
      reload: vi.fn()
    })
    vi.spyOn(movementsService, 'createMovement').mockResolvedValue({ id: 9 })

    await confirmWrite(mockReq, { pendingOperationId: 'pending-status' })

    expect(movementsService.createMovement).toHaveBeenCalledWith(expect.objectContaining({
      status: 'Pendiente',
      reference: 'Factura 0001-123',
      notes: 'Vence el 10',
      sourceChannel: 'mcp'
    }), 7)
  })

  it('confirmWrite de un payload viejo sin status persiste Pagado', async () => {
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue({
      id: 'pending-legacy',
      status: 'pending',
      expiresAt: new Date(Date.now() + 900000),
      operationType: 'income',
      payload: {
        amount: 1000,
        currencyCode: 'ARS',
        idCategory: 4,
        idWayToPay: 1,
        date: '2026-12-04T12:00:00.000Z',
        detail: 'Sueldo',
        idUser: 7
      },
      update: vi.fn().mockResolvedValue(undefined),
      reload: vi.fn()
    })
    vi.spyOn(movementsService, 'createMovement').mockResolvedValue({ id: 10 })

    await confirmWrite(mockReq, { pendingOperationId: 'pending-legacy' })

    const saved = movementsService.createMovement.mock.calls[0][0]
    expect(saved.status).toBe('Pagado')
    expect(saved.reference).toBeUndefined()
    expect(saved.notes).toBeUndefined()
  })

  it('listMovements suma status, reference y notes al final', async () => {
    vi.spyOn(Movement, 'count').mockResolvedValue(1)
    vi.spyOn(Movement, 'findAll').mockResolvedValue([{
      idMovementType: 2,
      amount: 15000,
      currencyCode: 'ARS',
      date: new Date('2026-12-04T12:00:00.000Z'),
      detail: 'Servicios',
      status: false,
      reference: 'Factura 0001-123',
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
    expect(result.items[0]).toMatchObject({
      type: 'expense',
      amount: 15000,
      status: false,
      reference: 'Factura 0001-123',
      notes: null
    })
  })
})
