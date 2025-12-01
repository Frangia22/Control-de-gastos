const { Movement, Category } = require('../models')
const { Op } = require('sequelize')
const moment = require('moment')

const getProjections = async (req) => {
  try {
    const { idUser } = req.user
    const projections = []

    // Calculate average balance change for the last 3 months
    let totalBalanceChange = 0
    for (let i = 1; i <= 3; i++) {
      const startOfMonth = moment().subtract(i, 'months').startOf('month').toDate()
      const endOfMonth = moment().subtract(i, 'months').endOf('month').toDate()

      const income = await Movement.sum('amount', {
        where: {
          idUser,
          date: { [Op.between]: [startOfMonth, endOfMonth] }
        },
        include: [{
          model: Category,
          where: { type: 'income' }
        }]
      }) || 0

      const expense = await Movement.sum('amount', {
        where: {
          idUser,
          date: { [Op.between]: [startOfMonth, endOfMonth] }
        },
        include: [{
          model: Category,
          where: { type: 'expense' }
        }]
      }) || 0

      totalBalanceChange += (income - expense)
    }

    const averageChange = totalBalanceChange / 3

    // Project for next 3 months
    let currentBalance = 0

    const totalIncome = await Movement.sum('amount', {
      where: { idUser },
      include: [{ model: Category, where: { type: 'income' } }]
    }) || 0

    const totalExpense = await Movement.sum('amount', {
      where: { idUser },
      include: [{ model: Category, where: { type: 'expense' } }]
    }) || 0

    currentBalance = totalIncome - totalExpense

    for (let i = 1; i <= 3; i++) {
      const projectedDate = moment().add(i, 'months').format('MMMM YYYY')
      currentBalance += averageChange
      projections.push({
        month: projectedDate,
        projectedBalance: currentBalance,
        averageChange: averageChange
      })
    }

    return projections
  } catch (error) {
    throw new Error(error)
  }
}

module.exports = {
  getProjections
}
