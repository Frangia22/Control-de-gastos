const { Op, Sequelize } = require('sequelize')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Movement, User, WayToPay, MovementType, Category } = require('../models')
const { validateMovementData } = require('../helpers/validations')
const { getMonth, getDate, getPreviousMonth } = require('../utils/getMonth')
const { getAuthenticatedUserId } = require('../helpers/tenant')
const { assertMovementOwnership } = require('../helpers/movementOwnership')
const {
  calculateSavingsPercentage,
  calculatePercentageChange
} = require('../helpers/movementCalculations')

const getAllMovements = async (req, res) => {
  try {
    const { page, size, search, type } = req.query
    const userId = getAuthenticatedUserId(req)
    const { limit, offset } = await getPagination(page, size)
    const condition = search ? { [Op.or]: [{ date: { [Op.substring]: `${search}` } }, { detail: { [Op.like]: `%${search}%` } }] } : null
    const condition2 = type ? { [Op.and]: [{ idMovementType: { [Op.eq]: `${type}` } }, { idUser: { [Op.eq]: userId } }] } : { [Op.and]: [{ idMovementType: { [Op.eq]: 1 } }, { idUser: { [Op.eq]: userId } }] }
    const movements = await Movement.findAndCountAll(
      {
        attributes: ['id', 'date', 'detail', 'amount', 'status', 'reference'],
        include: [
          {
            model: User,
            attributes: ['id', 'username']
          },
          {
            model: MovementType,
            attributes: ['id', 'name']
          },
          {
            model: WayToPay,
            attributes: ['id', 'name']
          },
          {
            model: Category,
            attributes: ['id', 'name', 'type']
          }
        ],
        where: {
          [Op.and]: [condition, condition2]
        },
        limit,
        offset,
        order: [['date', 'DESC']],
        raw: true
      }
    )
    return PaginateData(movements, page, limit)
  } catch (error) {
    throw new Error(error)
  }
}
const getOneMovement = async (id, userId) => {
  try {
    const movement = await Movement.findByPk(id, {
      attributes: ['id', 'date', 'detail', 'amount', 'status', 'reference', 'notes', 'idUser'],
      include: [
        {
          model: User,
          attributes: ['id', 'username']
        },
        {
          model: WayToPay,
          attributes: ['id', 'name']
        },
        {
          model: Category,
          attributes: ['id', 'name', 'type']
        }
      ]
    })
    if (!movement) return null
    assertMovementOwnership(movement, userId)
    return movement
  } catch (error) {
    throw error
  }
}
const getMovementTotalAndQuantity = async (req, res) => {
  try {
    const { type } = req.query
    const userId = getAuthenticatedUserId(req)
    const condition = type ? { [Op.and]: [{ idMovementType: { [Op.eq]: `${type}` } }, { idUser: { [Op.eq]: userId } }] } : { [Op.and]: [{ idMovementType: { [Op.eq]: 1 } }, { idUser: { [Op.eq]: userId } }] }

    // Current Month
    const { startOfMonth, endOfMonth } = getMonth()
    const conditionDate = { date: { [Op.between]: [startOfMonth, endOfMonth] } }

    const result = await Movement.findAll({
      attributes: [
        [Sequelize.fn('COUNT', '*'), 'quantityTotal'],
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'amountTotal']
      ],
      where: {
        [Op.and]: [condition, conditionDate]
      }
    })
    const { quantityTotal, amountTotal } = result[0].dataValues

    // Previous Month
    const { startOfPreviousMonth, endOfPreviousMonth } = getPreviousMonth()
    const conditionDatePrevious = { date: { [Op.between]: [startOfPreviousMonth, endOfPreviousMonth] } }

    const resultPrevious = await Movement.findAll({
      attributes: [
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'amountTotal']
      ],
      where: {
        [Op.and]: [condition, conditionDatePrevious]
      }
    })
    const amountTotalPrevious = resultPrevious[0].dataValues.amountTotal || 0

    const currentAmount = Number(amountTotal) || 0
    const previousAmount = Number(amountTotalPrevious)

    return {
      quantityTotal: quantityTotal || 0,
      amountTotal: amountTotal || 0,
      percentageChange: calculatePercentageChange(currentAmount, previousAmount)
    }
  } catch (error) {
    throw new Error(error)
  }
}

const getLastIncome = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const condition = { [Op.and]: [{ idMovementType: { [Op.eq]: 1 } }, { idUser: { [Op.eq]: userId } }] }
  const lastIncome = await Movement.findAll({
    attributes: ['id', 'date', 'detail', 'amount'],
    include: [
      {
        model: WayToPay,
        attributes: ['id', 'name']
      },
      {
        model: Category,
        attributes: ['id', 'name', 'type']
      }
    ],
    where: condition,
    limit: 5,
    order: [['date', 'DESC']],
    raw: true
  })
  return lastIncome
}

const getLastExpense = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const condition = { [Op.and]: [{ idMovementType: { [Op.eq]: 2 } }, { idUser: { [Op.eq]: userId } }] }
  const lastExpense = await Movement.findAll({
    attributes: ['id', 'date', 'detail', 'amount', 'status'],
    include: [
      {
        model: WayToPay,
        attributes: ['id', 'name']
      },
      {
        model: Category,
        attributes: ['id', 'name', 'type']
      }
    ],
    where: condition,
    limit: 5,
    order: [['date', 'DESC']],
    raw: true
  })
  return lastExpense
}

const getBalance = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const { startOfMonth, endOfMonth } = getMonth()
  const conditionDate = { date: { [Op.between]: [startOfMonth, endOfMonth] } }

  const { startOfPreviousMonth, endOfPreviousMonth } = getPreviousMonth()
  const conditionDatePrevious = { date: { [Op.between]: [startOfPreviousMonth, endOfPreviousMonth] } }

  try {
    // Current Month
    const incomeAmountTotal = await Movement.sum('amount', {
      where: {
        [Op.and]: [{ idMovementType: { [Op.eq]: 1 } }, { idUser: { [Op.eq]: userId } }, conditionDate]
      }
    })
    const expenseAmountTotal = await Movement.sum('amount', {
      where: {
        [Op.and]: [{ idMovementType: { [Op.eq]: 2 } }, { idUser: { [Op.eq]: userId } }, conditionDate]
      }
    })
    const balance = (incomeAmountTotal || 0) - (expenseAmountTotal || 0)

    // Previous Month
    const incomeAmountTotalPrevious = await Movement.sum('amount', {
      where: {
        [Op.and]: [{ idMovementType: { [Op.eq]: 1 } }, { idUser: { [Op.eq]: userId } }, conditionDatePrevious]
      }
    })
    const expenseAmountTotalPrevious = await Movement.sum('amount', {
      where: {
        [Op.and]: [{ idMovementType: { [Op.eq]: 2 } }, { idUser: { [Op.eq]: userId } }, conditionDatePrevious]
      }
    })
    const balancePrevious = (incomeAmountTotalPrevious || 0) - (expenseAmountTotalPrevious || 0)

    return {
      balance,
      income: incomeAmountTotal || 0,
      expense: expenseAmountTotal || 0,
      percentageChange: calculatePercentageChange(balance, balancePrevious, { useAbsDenominator: true })
    }
  } catch (error) {
    throw new Error(error)
  }
}

const getTotalAmountForMonth = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  try {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ]
    const historyAmountMovements = []
    // Para cada mes del año, calcula el total de ingresos y gastos
    for (let month = 0; month < 12; month++) {
      const { startOfDayMonth, endOfDayMonth } = getDate(month + 1)
      // Calcula el total de ingresos para el mes y año específicos
      const incomeAmountTotal = await Movement.sum('amount', {
        where: {
          [Op.and]: [{
            idMovementType: {
              [Op.eq]: 1
            }
          }, {
            idUser: {
              [Op.eq]: userId
            }
          }],
          date: {
            [Op.between]: [
              startOfDayMonth, // Primer día del mes
              endOfDayMonth // Último día del mes
            ]
          }
        }
      })
      // Calcula el total de gastos para el mes y año específicos
      const expenseAmountTotal = await Movement.sum('amount', {
        where: {
          [Op.and]: [{
            idMovementType: {
              [Op.eq]: 2
            }
          }, {
            idUser: {
              [Op.eq]: userId
            }
          }],
          date: {
            [Op.between]: [
              startOfDayMonth,
              endOfDayMonth
            ]
          }
        }
      })
      // Agrega los resultados al array de resultados
      historyAmountMovements.push({
        Mes: months[month],
        year: new Date().getFullYear(),
        Ingresos: incomeAmountTotal || 0,
        Egresos: expenseAmountTotal || 0
      })
    }
    return historyAmountMovements
  } catch (error) {
    throw new Error(error)
  }
}
const createMovement = async (movementData) => {
  const errors = await validateMovementData(movementData)
  console.log(errors)
  if (Object.keys(errors).length > 0) {
    throw new Error(JSON.stringify(errors))
  }
  try {
    const movement = await Movement.create({
      date: movementData.date,
      detail: movementData.detail,
      amount: movementData.amount,
      idUser: movementData.idUser,
      idMovementType: movementData.idMovementType,
      idWayToPay: movementData.idWayToPay,
      reference: movementData.reference,
      notes: movementData.notes,
      idCategory: movementData.idCategory,
      status: movementData.status
    })
    return movement
  } catch (error) {
    throw new Error(error)
  }
}
const updatedMovement = async (id, bodyData, userId) => {
  try {
    const findMovementExist = await Movement.findByPk(id)
    if (findMovementExist == null) return false
    assertMovementOwnership(findMovementExist, userId)
    const movementUpdated = await Movement.update(bodyData, {
      where: {
        id,
        idUser: userId
      }
    })
    return movementUpdated
  } catch (error) {
    throw error
  }
}

const deleteMovement = async (idsParam, userId) => {
  try {
    const ids = idsParam.split(',')
    const deleteCount = await Movement.destroy({
      where: {
        id: ids,
        idUser: userId
      }
    })
    return deleteCount
  } catch (error) {
    throw new Error(error)
  }
}

const getExpensesByCategory = async (req, res) => {
  const { month, year } = req.query
  const userId = getAuthenticatedUserId(req)
  try {
    let conditionDate = {}
    if (month && year) {
      // Adjust year if needed, getDate uses current year by default but we might want to be specific
      // For now, assuming getDate handles the month correctly for the current year or we need to pass year to it if modified.
      // Looking at utils/getMonth.js would be good, but let's assume standard behavior or construct dates manually if needed.
      // Actually, let's construct dates manually to be safe and support year.
      const startDate = new Date(year, month - 1, 1)
      const endDate = new Date(year, month, 0, 23, 59, 59, 999)
      conditionDate = { date: { [Op.between]: [startDate, endDate] } }
    }

    const expensesByCategory = await Movement.findAll({
      attributes: [
        [Sequelize.col('Category.name'), 'category'],
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'amount']
      ],
      include: [
        {
          model: Category,
          attributes: []
        }
      ],
      where: {
        [Op.and]: [
          { idMovementType: 2 }, // Expenses
          { idUser: userId },
          conditionDate
        ]
      },
      group: ['Category.name'],
      raw: true
    })

    return expensesByCategory
  } catch (error) {
    throw new Error(error)
  }
}

const getMonthlyStats = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const { startOfMonth, endOfMonth } = getMonth()
  const conditionDate = { date: { [Op.between]: [startOfMonth, endOfMonth] } }

  try {
    // 1. Categoría con más gasto
    const topCategory = await Movement.findAll({
      attributes: [
        [Sequelize.col('Category.name'), 'categoryName'],
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'totalAmount']
      ],
      include: [
        {
          model: Category,
          attributes: []
        }
      ],
      where: {
        [Op.and]: [
          { idMovementType: 2 }, // Expenses
          { idUser: userId },
          conditionDate
        ]
      },
      group: ['Category.id', 'Category.name'],
      order: [[Sequelize.fn('SUM', Sequelize.col('amount')), 'DESC']],
      limit: 1,
      raw: true
    })

    // 2. Día más gastador
    const topDay = await Movement.findAll({
      attributes: [
        'date',
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'totalAmount']
      ],
      where: {
        [Op.and]: [
          { idMovementType: 2 }, // Expenses
          { idUser: userId },
          conditionDate
        ]
      },
      group: ['date'],
      order: [[Sequelize.fn('SUM', Sequelize.col('amount')), 'DESC']],
      limit: 1,
      raw: true
    })

    // 3. Porcentaje de ahorro
    const incomeTotal = await Movement.sum('amount', {
      where: {
        [Op.and]: [
          { idMovementType: 1 }, // Income
          { idUser: userId },
          conditionDate
        ]
      }
    })

    const expenseTotal = await Movement.sum('amount', {
      where: {
        [Op.and]: [
          { idMovementType: 2 }, // Expenses
          { idUser: userId },
          conditionDate
        ]
      }
    })

    const income = incomeTotal || 0
    const expense = expenseTotal || 0
    const savingsPercentage = calculateSavingsPercentage(income, expense)

    // 4. Ranking de categorías (Top 5)
    const categoryRanking = await Movement.findAll({
      attributes: [
        [Sequelize.col('Category.name'), 'categoryName'],
        [Sequelize.fn('SUM', Sequelize.col('amount')), 'totalAmount']
      ],
      include: [
        {
          model: Category,
          attributes: []
        }
      ],
      where: {
        [Op.and]: [
          { idMovementType: 2 }, // Expenses
          { idUser: userId },
          conditionDate
        ]
      },
      group: ['Category.id', 'Category.name'],
      order: [[Sequelize.fn('SUM', Sequelize.col('amount')), 'DESC']],
      limit: 5,
      raw: true
    })

    return {
      topCategory: topCategory[0] || { categoryName: 'N/A', totalAmount: 0 },
      topDay: topDay[0] || { date: null, totalAmount: 0 },
      savingsPercentage,
      categoryRanking: categoryRanking || []
    }
  } catch (error) {
    throw new Error(error)
  }
}

module.exports = {
  getAllMovements,
  getOneMovement,
  getMovementTotalAndQuantity,
  getBalance,
  getTotalAmountForMonth,
  getLastIncome,
  getLastExpense,
  createMovement,
  updatedMovement,
  deleteMovement,
  getExpensesByCategory,
  getMonthlyStats
}
