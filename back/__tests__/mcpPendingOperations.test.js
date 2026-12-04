const { McpPendingOperation } = require('../models')
const {
  createProposal,
  confirmWrite,
  PENDING_TTL_MS
} = require('../services/mcpPendingOperations')

describe('mcpPendingOperations', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-08-29T18:00:00.000Z'))
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('crea propuesta con TTL 15 minutos', async () => {
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'uuid-1',
      expiresAt: new Date(Date.now() + PENDING_TTL_MS)
    })

    const result = await createProposal({
      idUser: 7,
      operationType: 'expense',
      payload: { amount: 100 },
      summaryEs: 'Egreso de prueba'
    })

    expect(result.pendingOperationId).toBe('uuid-1')
    expect(McpPendingOperation.create).toHaveBeenCalledWith(expect.objectContaining({
      expiresAt: new Date('2026-08-29T18:15:00.000Z')
    }), expect.any(Object))
  })

  it('cancela pendiente anterior al crear una nueva', async () => {
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([1])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({ id: 'uuid-2', expiresAt: new Date() })

    await createProposal({
      idUser: 7,
      operationType: 'income',
      payload: {},
      summaryEs: 'Ingreso'
    })

    expect(McpPendingOperation.update).toHaveBeenCalledWith(
      { status: 'cancelled' },
      expect.objectContaining({ where: { idUser: 7, status: 'pending' } })
    )
  })

  it('confirmWrite es idempotente', async () => {
    const pending = {
      id: 'uuid-3',
      status: 'confirmed',
      resultRef: { entity: 'movement', id: 99 },
      reload: vi.fn()
    }
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pending)

    const result = await confirmWrite({
      pendingOperationId: 'uuid-3',
      idUser: 7,
      persistFn: vi.fn()
    })

    expect(result.status).toBe('already_confirmed')
    expect(result.id).toBe(99)
  })

  it('confirmWrite parsea un payload guardado como texto', async () => {
    const pending = {
      id: 'uuid-5',
      status: 'pending',
      operationType: 'expense',
      payload: JSON.stringify({ amount: 1500, detail: 'Pan', date: '2026-08-29T18:00:00.000Z', idWayToPay: 1 }),
      expiresAt: new Date('2026-08-29T18:15:00.000Z'),
      update: vi.fn().mockResolvedValue(undefined),
      reload: vi.fn()
    }
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pending)
    const persistFn = vi.fn().mockResolvedValue({ entity: 'movement', id: 4, message: 'ok' })

    const result = await confirmWrite({
      pendingOperationId: 'uuid-5',
      idUser: 7,
      persistFn
    })

    expect(persistFn).toHaveBeenCalledWith(
      { amount: 1500, detail: 'Pan', date: '2026-08-29T18:00:00.000Z', idWayToPay: 1 },
      'expense'
    )
    expect(result.status).toBe('confirmed')
  })

  it('confirmWrite rechaza un payload que no es JSON', async () => {
    const pending = {
      id: 'uuid-6',
      status: 'pending',
      operationType: 'expense',
      payload: '{no',
      expiresAt: new Date('2026-08-29T18:15:00.000Z'),
      update: vi.fn(),
      reload: vi.fn()
    }
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pending)
    const persistFn = vi.fn()

    await expect(confirmWrite({
      pendingOperationId: 'uuid-6',
      idUser: 7,
      persistFn
    })).rejects.toThrow(/leer los datos/)
    expect(persistFn).not.toHaveBeenCalled()
  })

  it('already_confirmed lee resultRef guardado como texto', async () => {
    const pending = {
      id: 'uuid-7',
      status: 'confirmed',
      resultRef: JSON.stringify({ entity: 'movement', id: 12 }),
      reload: vi.fn()
    }
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pending)

    const result = await confirmWrite({
      pendingOperationId: 'uuid-7',
      idUser: 7,
      persistFn: vi.fn()
    })

    expect(result.entity).toBe('movement')
    expect(result.id).toBe(12)
  })

  it('rechaza confirmación expirada', async () => {
    const pending = {
      id: 'uuid-4',
      status: 'pending',
      expiresAt: new Date('2026-08-29T17:00:00.000Z'),
      update: vi.fn().mockResolvedValue(undefined),
      reload: vi.fn().mockResolvedValue({
        id: 'uuid-4',
        status: 'expired',
        expiresAt: new Date('2026-08-29T17:00:00.000Z')
      })
    }
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(pending)

    await expect(confirmWrite({
      pendingOperationId: 'uuid-4',
      idUser: 7,
      persistFn: vi.fn()
    })).rejects.toThrow(/expiró/)
  })
})
