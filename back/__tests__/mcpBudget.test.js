const { Budget, Category, McpPendingOperation } = require('../models')
const { proposeBudget } = require('../mcp/tools/proposeBudget')
const { persistPendingOperation } = require('../services/mcpWriteExecutor')
const { updateBudget, deleteBudget, upsertBudgetForUser } = require('../services/budgets')

const mockReq = { mcpUser: { idUser: 7 } }

describe('proposeBudget', () => {
  beforeEach(() => {
    vi.spyOn(McpPendingOperation.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([0])
    vi.spyOn(McpPendingOperation, 'create').mockResolvedValue({
      id: 'pending-budget',
      expiresAt: new Date('2026-12-04T18:15:00.000Z')
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('crea un presupuesto cuando la categoría no tiene uno', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 3, name: 'Comida', type: 'expense' }])
    vi.spyOn(Budget, 'findAll').mockResolvedValue([])

    await proposeBudget(mockReq, { categoryName: 'Comida', amount: 200000 })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.operationType).toBe('budget_upsert')
    expect(created.payload).toMatchObject({
      idUser: 7,
      idCategory: 3,
      amount: 200000,
      existingBudgetId: null
    })
    expect(created.summaryEs).toBe('Crear presupuesto de $200.000 ARS para Comida.')
  })

  it('actualiza el presupuesto existente sin crear otro', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 3, name: 'Comida', type: 'expense' }])
    vi.spyOn(Budget, 'findAll').mockResolvedValue([{ id: 9, idUser: 7, idCategory: 3, amount: 150000 }])

    await proposeBudget(mockReq, { categoryName: 'Comida', amount: 200000 })

    const created = McpPendingOperation.create.mock.calls[0][0]
    expect(created.payload.existingBudgetId).toBe(9)
    expect(created.summaryEs).toBe('Cambiar el presupuesto de Comida: $150.000 → $200.000 ARS.')
  })

  it('rechaza una categoría de ingreso', async () => {
    vi.spyOn(Category, 'findAll').mockResolvedValue([{ id: 8, name: 'Sueldo', type: 'income' }])

    const result = await proposeBudget(mockReq, { categoryName: 'Sueldo', amount: 1000 })

    expect(result.error).toBe('INVALID_CATEGORY')
    expect(result.message).toMatch(/egreso/)
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })

  it('rechaza un monto que no es mayor a cero', async () => {
    const result = await proposeBudget(mockReq, { categoryName: 'Comida', amount: 0 })

    expect(result.error).toBe('INVALID_AMOUNT')
    expect(McpPendingOperation.create).not.toHaveBeenCalled()
  })
})

describe('upsertBudgetForUser', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('actualiza el de menor id del usuario y no toca el de otro', async () => {
    const ownLow = { id: 2, idUser: 7, idCategory: 3, amount: 100, update: vi.fn().mockResolvedValue(true) }
    const ownHigh = { id: 9, idUser: 7, idCategory: 3, amount: 150000, update: vi.fn() }
    const other = { id: 4, idUser: 8, idCategory: 3, amount: 10, update: vi.fn() }
    vi.spyOn(Budget.sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(Budget, 'findAll').mockImplementation(async ({ where }) => {
      return [ownHigh, other, ownLow].filter((row) => row.idUser === where.idUser && row.idCategory === where.idCategory)
    })

    const saved = await upsertBudgetForUser(7, 3, 200000)

    expect(saved.id).toBe(2)
    expect(ownLow.update).toHaveBeenCalledWith({ amount: 200000 }, expect.any(Object))
    expect(ownHigh.update).not.toHaveBeenCalled()
    expect(other.update).not.toHaveBeenCalled()
  })
})

describe('presupuestos REST', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('updateBudget y deleteBudget filtran por id e idUser', async () => {
    vi.spyOn(Budget, 'update').mockResolvedValue([1])
    vi.spyOn(Budget, 'findOne').mockResolvedValue({ id: 9 })
    vi.spyOn(Budget, 'destroy').mockResolvedValue(1)

    await updateBudget(9, 7, { amount: 50 })
    await deleteBudget(9, 7)

    expect(Budget.update).toHaveBeenCalledWith({ amount: 50 }, { where: { id: 9, idUser: 7 } })
    expect(Budget.destroy).toHaveBeenCalledWith({ where: { id: 9, idUser: 7 } })
  })
})

describe('confirm budget_upsert', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('vuelve a leer el presupuesto del usuario al confirmar', async () => {
    const budgets = require('../services/budgets')
    vi.spyOn(budgets, 'upsertBudgetForUser').mockResolvedValue({ id: 2 })

    const result = await persistPendingOperation(mockReq, {
      idUser: 8,
      idCategory: 3,
      amount: 200000,
      existingBudgetId: 4
    }, 'budget_upsert')

    expect(budgets.upsertBudgetForUser).toHaveBeenCalledWith(7, 3, 200000)
    expect(result).toMatchObject({ entity: 'budget', id: 2, message: 'Presupuesto guardado correctamente.' })
  })
})
