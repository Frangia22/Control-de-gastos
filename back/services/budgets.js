const { Budget, Movement, Category } = require('../models')
const { Op } = require('sequelize')
const moment = require('moment')
const { getRatesForConversion } = require('../helpers/conversionContext')
const { convertAmountToArs } = require('../helpers/currencyConversion')

const createBudget = async (budgetData) => {
  try {
    const newBudget = await Budget.create(budgetData)
    return newBudget
  } catch (error) {
    throw new Error(error)
  }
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

const updateBudget = async (id, budgetData) => {
  try {
    const [updated] = await Budget.update(budgetData, {
      where: { id }
    })
    if (updated) {
      const updatedBudget = await Budget.findOne({ where: { id } })
      return updatedBudget
    }
    return null
  } catch (error) {
    throw new Error(error)
  }
}

const deleteBudget = async (id) => {
  try {
    const deleted = await Budget.destroy({
      where: { id }
    })
    return deleted
  } catch (error) {
    throw new Error(error)
  }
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
