const { Budget, Movement, Category } = require('../models')
const { Op } = require('sequelize')
const moment = require('moment')
const { getRatesForConversion } = require('../helpers/conversionContext')
const { convertAmountToArs } = require('../helpers/currencyConversion')
const { httpError } = require('../helpers/httpError')

const createBudget = async (idUser, input) => {
  const amount = Number(input && input.amount)
  const idCategory = Number(input && input.idCategory)
  if (!Number.isInteger(idCategory) || idCategory <= 0) {
    throw httpError('La categoría es inválida', 400)
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw httpError('El monto debe ser mayor a 0', 400)
  }
  const category = await Category.findByPk(idCategory)
  if (!category) {
    throw httpError('La categoría no existe', 400)
  }
  return upsertBudgetForUser(idUser, idCategory, amount)
}

const getBudgets = async (req) => {
  try {
    const { idUser } = req.user
    const budgets = await Budget.findAll({
      where: { idUser },
      include: [{ model: Category }]
    })
    return budgets
  } catch (error) {
    throw new Error(error)
  }
}

const updateBudget = async (id, idUser, budgetData) => {
  const amount = Number(budgetData && budgetData.amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    throw httpError('El monto debe ser mayor a 0', 400)
  }
  const [updated] = await Budget.update({ amount }, {
    where: { id, idUser }
  })
  if (!updated) return null
  return Budget.findOne({ where: { id, idUser } })
}

const deleteBudget = async (id, idUser) => {
  return Budget.destroy({
    where: { id, idUser }
  })
}

const getBudgetsStatus = async (req) => {
  try {
    const { idUser } = req.user
    const startOfMonth = moment().startOf('month').toDate()
    const endOfMonth = moment().endOf('month').toDate()

    const budgets = await Budget.findAll({
      where: { idUser },
      include: [{ model: Category }]
    })

    const ratesResult = await getRatesForConversion()
    if (!ratesResult.ok) {
      return {
        conversionStatus: 'unavailable',
        conversionMessage: 'No se pudieron calcular los totales convertidos.',
        budgets: budgets.map((budget) => ({
          ...budget.toJSON(),
          spent: null,
          percentage: null,
          remaining: null
        }))
      }
    }

    const expenses = await Movement.findAll({
      attributes: ['amount', 'currencyCode', 'idCategory'],
      where: {
        idUser,
        idMovementType: 2,
        date: { [Op.between]: [startOfMonth, endOfMonth] }
      },
      raw: true
    })

    const budgetsStatus = budgets.map((budget) => {
      const categoryExpenses = expenses.filter((expense) => expense.idCategory === budget.idCategory)
      const totalSpent = categoryExpenses.reduce((total, expense) => {
        return total + convertAmountToArs(
          expense.amount,
          expense.currencyCode || 'ARS',
          ratesResult.rates
        )
      }, 0)

      return {
        ...budget.toJSON(),
        spent: totalSpent,
        percentage: budget.amount > 0 ? (totalSpent / budget.amount) * 100 : null,
        remaining: budget.amount - totalSpent
      }
    })

    return {
      conversionStatus: 'ok',
      budgets: budgetsStatus,
      exchangeRates: ratesResult.exchangeRates
    }
  } catch (error) {
    console.error('Error in getBudgetsStatus:', error)
    throw error
  }
}

const upsertBudgetForUser = async (idUser, idCategory, amount) => {
  return Budget.sequelize.transaction(async (transaction) => {
    const rows = await Budget.findAll({
      where: { idUser, idCategory },
      order: [['id', 'ASC']],
      transaction
    })
    const existing = [...rows].sort((left, right) => left.id - right.id)
    if (existing.length === 0) {
      return Budget.create({ idUser, idCategory, amount }, { transaction })
    }
    await existing[0].update({ amount }, { transaction })
    return existing[0]
  })
}

module.exports = {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget,
  getBudgetsStatus,
  upsertBudgetForUser
}
