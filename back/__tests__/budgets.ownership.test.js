const { Budget, Category } = require('../models')

describe('propiedad de presupuestos', () => {
  let budgetsService

  beforeEach(() => {
    vi.resetModules()
    budgetsService = require('../services/budgets')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('crea un presupuesto por usuario y categoría e ignora el resto del body', async () => {
    vi.spyOn(Category, 'findByPk').mockResolvedValue({ id: 3 })
    const transaction = { id: 'tx' }
    vi.spyOn(Budget.sequelize, 'transaction').mockImplementation(async (work) => work(transaction))
    vi.spyOn(Budget, 'findAll').mockResolvedValue([])
    vi.spyOn(Budget, 'create').mockResolvedValue({ id: 9 })

    await budgetsService.createBudget(4, { idCategory: 3, amount: 100, idUser: 99, notes: 'no' })

    expect(Budget.create).toHaveBeenCalledWith(
      { idUser: 4, idCategory: 3, amount: 100 },
      { transaction }
    )
  })

  it('rechaza un monto que no es mayor a 0 y una categoría inexistente', async () => {
    vi.spyOn(Category, 'findByPk').mockResolvedValue(null)
    vi.spyOn(Budget, 'create').mockResolvedValue({ id: 1 })

    await expect(budgetsService.createBudget(4, { idCategory: 3, amount: 0 })).rejects.toMatchObject({ statusCode: 400 })
    await expect(budgetsService.createBudget(4, { idCategory: 3, amount: 10 })).rejects.toMatchObject({ statusCode: 400 })
    expect(Budget.create).not.toHaveBeenCalled()
  })

  it('actualiza y borra solo el presupuesto del usuario', async () => {
    vi.spyOn(Budget, 'update').mockResolvedValueOnce([1]).mockResolvedValueOnce([0])
    vi.spyOn(Budget, 'findOne').mockResolvedValue({ id: 2 })
    vi.spyOn(Budget, 'destroy').mockResolvedValue(1)

    await budgetsService.updateBudget(2, 4, { amount: 50, idUser: 9 })
    const missing = await budgetsService.updateBudget(8, 4, { amount: 50 })
    await budgetsService.deleteBudget(2, 4)

    expect(Budget.update).toHaveBeenNthCalledWith(1, { amount: 50 }, { where: { id: 2, idUser: 4 } })
    expect(Budget.destroy).toHaveBeenCalledWith({ where: { id: 2, idUser: 4 } })
    expect(missing).toBeNull()
  })
})
