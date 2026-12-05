const { z } = require('zod')
const { Movement, McpPendingOperation, WalletTransaction } = require('../models')
const { movementDeleteSchema } = require('../mcp/server')
const { proposeMovementDelete } = require('../mcp/tools/proposeMovementDelete')
const { persistPendingOperation } = require('../services/mcpWriteExecutor')
const { confirmWrite } = require('../services/mcpPendingOperations')
const movementsService = require('../services/movements')

const mockReq = { mcpUser: { idUser: 7 } }

function ownMovement () {
  return {
    id: 42,
    idUser: 7,
    idMovementType: 2,
    amount: 15000,
    currencyCode: 'ARS',
    detail: 'Luz',
    date: new Date('2026-12-03T00:00:00.000Z'),
    Category: { name: 'Servicios' }
  }
}

describe('proposeMovementDelete', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-delete',
      expiresAt: new Date('2026-12-04T18:15:00.000Z')
    })
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('identifica el movimiento y avisa que no se puede deshacer', async () => {
    await proposeMovementDelete(mockReq, { movementId: 42 })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.operationType).toBe('movement_delete')
    expect(created.payload).toMatchObject({ idUser: 7, movementId: 42 })
    expect(created.summaryEs).toBe(
      'Borrar el egreso «Luz» (Servicios, $15.000 ARS, 03/12/2026). Esta acción no se puede deshacer.'
    )
  })

  it('un id ajeno o inexistente no crea pendiente', async () => {
    Movement.findOne.mockResolvedValue(null)

    const result = await proposeMovementDelete(mockReq, { movementId: 99 })

    expect(result).toEqual({ error: 'MOVEMENT_NOT_FOUND', message: 'No encontramos ese movimiento.' })
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
    expect(Movement.findOne).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: 99, idUser: 7 })
    }))
  })

  it('el schema rechaza un id con coma o que no es entero', () => {
    const schema = z.object(movementDeleteSchema)
    expect(schema.safeParse({ movementId: 42 }).success).toBe(true)
    expect(schema.safeParse({ movementId: '1,2' }).success).toBe(false)
    expect(schema.safeParse({ movementId: 1.5 }).success).toBe(false)
  })
})

describe('confirm movement_delete', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('borra solo ese id y no toca wallets', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(ownMovement())
    vi.spyOn(movementsService, 'deleteMovement').mockResolvedValue(1)
    const walletDestroy = vi.spyOn(WalletTransaction, 'destroy').mockResolvedValue(0)

    const result = await persistPendingOperation(mockReq, {
      idUser: 7,
      movementId: 42
    }, 'movement_delete')

    expect(movementsService.deleteMovement).toHaveBeenCalledWith('42', 7)
    expect(walletDestroy).not.toHaveBeenCalled()
    expect(result).toMatchObject({
      entity: 'movement',
      id: 42,
      message: 'Movimiento borrado correctamente.'
    })
  })

  it('no borra un id de otro usuario', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(null)
    const remove = vi.spyOn(movementsService, 'deleteMovement')

    await expect(persistPendingOperation(mockReq, {
      idUser: 7,
      movementId: 99
    }, 'movement_delete')).rejects.toMatchObject({
      code: 'MOVEMENT_NOT_FOUND',
      message: 'No encontramos ese movimiento.'
    })
    expect(remove).not.toHaveBeenCalled()
  })

  it('confirmar dos veces no borra dos veces', async () => {
    const persistFn = vi.fn().mockResolvedValue({
      entity: 'movement',
      id: 42,
      message: 'Movimiento borrado correctamente.'
    })
    const pending = {
      id: 'uuid-del',
      status: 'pending',
      operationType: 'movement_delete',
      payload: { idUser: 7, movementId: 42 },
      expiresAt: new Date(Date.now() + 60000),
      resultRef: null,
      update: vi.fn().mockImplementation(async (values) => {
        Object.assign(pending, values)
      }),
      reload: vi.fn().mockImplementation(async () => pending)
    }
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pending)

    const first = await confirmWrite({ pendingOperationId: 'uuid-del', idUser: 7, persistFn })
    const second = await confirmWrite({ pendingOperationId: 'uuid-del', idUser: 7, persistFn })

    expect(first.status).toBe('confirmed')
    expect(second.status).toBe('already_confirmed')
    expect(persistFn).toHaveBeenCalledTimes(1)
  })
})
