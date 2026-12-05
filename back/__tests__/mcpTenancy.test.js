const { Movement, Budget, Category, McpPendingOperation } = require('../models')
const { confirmWrite } = require('../services/mcpPendingOperations')
const { proposeMovementUpdate, proposeMovementStatus } = require('../mcp/tools/proposeMovementUpdate')
const { proposeMovementDelete } = require('../mcp/tools/proposeMovementDelete')
const { proposeBudget } = require('../mcp/tools/proposeBudget')
const { proposeWallet } = require('../mcp/tools/proposeWallet')
const walletNaming = require('../helpers/walletNaming')
const mcpReads = require('../services/mcpReads')
const conversionContext = require('../helpers/conversionContext')

const foreignReq = { mcpUser: { idUser: 1 } }

describe('mcpTenancy', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-foreign',
      expiresAt: new Date(Date.now() + 60000)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('usuario A no confirma pendiente de usuario B', async () => {
    vi.spyOn(McpPendingOperation, 'findOne').mockResolvedValue(null)

    await expect(confirmWrite({
      pendingOperationId: 'foreign-op',
      idUser: 1,
      persistFn: vi.fn()
    })).rejects.toThrow(/No encontramos/)
  })

  it('proposeMovementUpdate no toca un movimiento de otro usuario', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(null)

    const result = await proposeMovementUpdate(foreignReq, { movementId: 42, amount: 10 })

    expect(result.error).toBe('MOVEMENT_NOT_FOUND')
    expect(Movement.findOne).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: 42, idUser: 1 })
    }))
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('proposeMovementStatus no toca un movimiento de otro usuario', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(null)

    const result = await proposeMovementStatus(foreignReq, { movementId: 42, status: true })

    expect(result.error).toBe('MOVEMENT_NOT_FOUND')
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('proposeMovementDelete no borra un movimiento de otro usuario', async () => {
    vi.spyOn(Movement, 'findOne').mockResolvedValue(null)

    const result = await proposeMovementDelete(foreignReq, { movementId: 42 })

    expect(result.error).toBe('MOVEMENT_NOT_FOUND')
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('proposeBudget queda en el usuario del token', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 3, name: 'Comida', type: 'expense' }])
    vi.spyOn(Budget, 'findAll').mockResolvedValue([])

    await proposeBudget(foreignReq, { categoryName: 'Comida', amount: 1000 })

    expect(Budget.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { idUser: 1, idCategory: 3 }
    }))
    expect(McpPendingOperation.create.mock.calls[0][0].payload.idUser).toBe(1)
  })

  it('proposeWallet valida el nombre para el usuario del token', async () => {
    vi.spyOn(walletNaming, 'ensureUniqueWalletName').mockResolvedValue(undefined)

    await proposeWallet(foreignReq, { name: 'Viaje' })

    expect(walletNaming.ensureUniqueWalletName).toHaveBeenCalledWith(1, 'Viaje')
    expect(McpPendingOperation.create.mock.calls[0][0].payload.idUser).toBe(1)
  })

  it('getCategoryBreakdown consulta solo al usuario del token', async () => {
    vi.spyOn(conversionContext, 'getRatesForConversion').mockResolvedValue({ ok: true, rates: { ARS: 1 } })
    vi.spyOn(Movement, 'findAll').mockResolvedValue([])

    await mcpReads.getCategoryBreakdown(foreignReq, { from: '2026-11-01', to: '2026-11-30' })

    expect(Movement.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ idUser: 1 })
    }))
  })
})
