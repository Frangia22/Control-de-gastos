const { Movement, Category, McpPendingOperation } = require('../models')
const { proposeMovementUpdate, proposeMovementStatus } = require('../mcp/tools/proposeMovementUpdate')
const { persistPendingOperation } = require('../services/mcpWriteExecutor')
const movementsService = require('../services/movements')

const mockReq = { mcpUser: { idUser: 7 } }

function ownMovement (overrides = {}) {
  return {
    id: 42,
    idUser: 7,
    idMovementType: 2,
    amount: 15000,
    currencyCode: 'ARS',
    detail: 'Luz',
    date: new Date('2026-12-03T00:00:00.000Z'),
    idWayToPay: 1,
    idCategory: 4,
    status: true,
    reference: null,
    notes: null,
    Category: { id: 4, name: 'Servicios', type: 'expense' },
    WayToPay: { id: 1, name: 'Transferencia' },
    ...overrides
  }
}

describe('proposeMovementUpdate', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-update',
      expiresAt: new Date('2026-12-04T18:15:00.000Z')
    })
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('cambia solo el monto y lo muestra antes y después', async () => {
    await proposeMovementUpdate(mockReq, { movementId: 42, amount: 12000 })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.operationType).toBe('movement_update')
    expect(created.payload.changes).toEqual({ amount: 12000 })
    expect(created.summaryEs).toBe(
      'Corregir el egreso «Luz» (Servicios, $15.000 ARS, 03/12/2026): monto $15.000 → $12.000.'
    )
    expect(Movement.findOne).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: 42, idUser: 7 })
    }))
  })

  it('sin campos a cambiar no crea pendiente', async () => {
    const result = await proposeMovementUpdate(mockReq, { movementId: 42 })

    expect(result.error).toBe('INVALID_MOVEMENT')
    expect(result.message).toBe('Indicá al menos un dato para corregir.')
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('rechaza una categoría de otro tipo', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([
      { id: 8, name: 'Sueldo', type: 'income' }
    ])

    const result = await proposeMovementUpdate(mockReq, {
      movementId: 42,
      categoryName: 'Sueldo'
    })

    expect(result.error).toBe('INVALID_MOVEMENT')
    expect(result.message).toBe('La categoría no corresponde al tipo del movimiento.')
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('rechaza datos inválidos sin crear pendiente', async () => {
    const result = await proposeMovementUpdate(mockReq, { movementId: 42, detail: 'ab' })

    expect(result.error).toBe('INVALID_MOVEMENT')
    expect(result.message).toMatch(/detalle/i)
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('un movimiento ajeno y uno inexistente dan el mismo mensaje', async () => {
    Movement.findOne.mockResolvedValue(null)

    const missing = await proposeMovementUpdate(mockReq, { movementId: 99, amount: 10 })
    const foreign = await proposeMovementUpdate(mockReq, { movementId: 100, amount: 10 })

    expect(missing).toEqual({ error: 'MOVEMENT_NOT_FOUND', message: 'No encontramos ese movimiento.' })
    expect(foreign).toEqual(missing)
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })
})

describe('proposeMovementStatus', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-status',
      expiresAt: new Date('2026-12-04T18:15:00.000Z')
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('marca pendiente con movement_update y solo status', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: true }))

    await proposeMovementStatus(mockReq, { movementId: 42, status: false })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.operationType).toBe('movement_update')
    expect(created.payload.changes).toEqual({ status: false })
    expect(created.summaryEs).toBe(
      'Marcar como pendiente de pago el egreso «Luz» (Servicios, $15.000 ARS, 03/12/2026).'
    )
  })

  it('marca pagado cuando el movimiento está pendiente', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: false }))

    await proposeMovementStatus(mockReq, { movementId: 42, status: true })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.payload.changes).toEqual({ status: true })
    expect(created.summaryEs).toBe(
      'Marcar como pagado el egreso «Luz» (Servicios, $15.000 ARS, 03/12/2026).'
    )
  })

  it('reconoce el texto que guarda la web: Pendiente ya es pendiente de pago', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: 'Pendiente' }))

    const result = await proposeMovementStatus(mockReq, { movementId: 42, status: false })

    expect(result.error).toBe('NO_CHANGE')
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('reconoce el texto que guarda la web: Pagado ya es pagado', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: 'Pagado' }))

    const result = await proposeMovementStatus(mockReq, { movementId: 42, status: true })

    expect(result.error).toBe('NO_CHANGE')
  })

  it('marca pagado un egreso que la web dejó como No pagado', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: 'No pagado' }))

    await proposeMovementStatus(mockReq, { movementId: 42, status: true })

    expect(McpPendingOperation.create.mock.calls[0][0].payload.changes).toEqual({ status: true })
  })

  it('un estado desconocido no se toma por pagado: permite marcarlo', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: null }))

    const result = await proposeMovementStatus(mockReq, { movementId: 42, status: true })

    expect(result.error).toBeUndefined()
    expect(McpPendingOperation.create).toHaveBeenCalled()
  })

  it('no crea pendiente si el estado ya es el mismo', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: true }))

    const result = await proposeMovementStatus(mockReq, { movementId: 42, status: true })

    expect(result).toEqual({
      error: 'NO_CHANGE',
      message: 'Ese movimiento ya está marcado como pagado.'
    })
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('no crea pendiente si ya está pendiente de pago', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement({ status: false }))

    const result = await proposeMovementStatus(mockReq, { movementId: 42, status: false })

    expect(result).toEqual({
      error: 'NO_CHANGE',
      message: 'Ese movimiento ya está marcado como pendiente de pago.'
    })
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })
})

describe('confirm movement_update', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([[true, 'Pagado'], [false, 'Pendiente']])('guarda status %s como el texto %s, igual que la web', async (status, text) => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement())
    vi.spyOn(movementsService, 'updatedMovement').mockResolvedValue([1])

    await persistPendingOperation(mockReq, { idUser: 7, movementId: 42, changes: { status } }, 'movement_update')

    expect(movementsService.updatedMovement).toHaveBeenCalledWith(42, { status: text }, 7)
  })

  it('persiste solo los campos cambiados', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement())
    vi.spyOn(movementsService, 'updatedMovement').mockResolvedValue([1])

    const result = await persistPendingOperation(mockReq, {
      idUser: 7,
      movementId: 42,
      changes: { amount: 12000, idUser: 8, idMovementType: 1, sourceChannel: 'web' }
    }, 'movement_update')

    expect(movementsService.updatedMovement).toHaveBeenCalledWith(42, { amount: 12000 }, 7)
    expect(result).toMatchObject({ entity: 'movement', id: 42, message: 'Movimiento actualizado correctamente.' })
  })

  it('no modifica nada si el movimiento ya no existe', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(null)
    const update = vi.spyOn(movementsService, 'updatedMovement')

    await expect(persistPendingOperation(mockReq, {
      idUser: 7,
      movementId: 42,
      changes: { amount: 12000 }
    }, 'movement_update')).rejects.toMatchObject({
      code: 'MOVEMENT_NOT_FOUND',
      message: 'No encontramos ese movimiento.'
    })
    expect(update).not.toHaveBeenCalled()
  })
})
