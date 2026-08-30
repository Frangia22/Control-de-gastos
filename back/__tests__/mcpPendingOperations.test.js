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
