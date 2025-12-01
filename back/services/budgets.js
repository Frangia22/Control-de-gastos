const { Budget, Movement, Category } = require('../models')
const { Op } = require('sequelize')
const moment = require('moment')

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
    const budgetsStatus = await Promise.all(budgets.map(async (budget) => {
      const totalSpent = await Movement.sum('amount', {
        where: {
          idUser,
          idCategory: budget.idCategory,
          date: {
            [Op.between]: [startOfMonth, endOfMonth]
          }
        }
      }) || 0

      return {
        ...budget.toJSON(),
        spent: totalSpent,
        percentage: (totalSpent / budget.amount) * 100,
        remaining: budget.amount - totalSpent
      }
    }))

    return budgetsStatus
  } catch (error) {
    console.error('Error in getBudgetsStatus:', error)
    throw error
  }
}

module.exports = {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget,
  getBudgetsStatus
}
