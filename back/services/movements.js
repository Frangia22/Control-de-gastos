const { Op, Sequelize } = require('sequelize')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Movement, User, WayToPay, MovementType, Category } = require('../models')
const { validateMovementData } = require('../helpers/validations')
const { getMonth, getPreviousMonth, resolvePeriod } = require('../utils/getMonth')
const { getAuthenticatedUserId } = require('../helpers/tenant')
const { assertMovementOwnership } = require('../helpers/movementOwnership')
const { resolveCurrencyCode } = require('../helpers/currencyValidation')
const { convertMovementsAggregate } = require('../helpers/conversionContext')
const { aggregateByCurrency, sumMovementsByTypeInArs, groupTotalsInArs } = require('../helpers/movementAggregates')
const { getRatesForConversion } = require('../helpers/conversionContext')
const { paidStatusClause, pendingStatusClause } = require('../helpers/movementStatus')
const { movementSearchClause } = require('../helpers/movementSearch')
const {
  calculateSavingsPercentage,
  calculatePercentageChange
} = require('../helpers/movementCalculations')

const INVALID_STATUS_MESSAGE = 'Estado inválido. Usá pending o paid.'

const parseStatusFilter = (status) => {
  if (status === undefined || status === null || status === '') return null
  if (status === 'pending') return false
  if (status === 'paid') return true
  const error = new Error(INVALID_STATUS_MESSAGE)
  error.statusCode = 400
  throw error
}

const toDateKey = (value) => {
  if (typeof value === 'string') return value.slice(0, 10)
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10)
  return String(value ?? '').slice(0, 10)
}

const todayInBuenosAires = (now = new Date()) => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Argentina/Buenos_Aires',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(now)

const buildStatusSummary = async (rows, statusFilter, now = new Date()) => {
  if (rows.length === 0) {
    return {
      count: 0,
      totalArs: 0,
      oldestDate: null,
      overdueCount: 0,
      conversionStatus: 'ok'
    }
  }

  const dateKeys = rows.map((row) => toDateKey(row.date))
  const oldestDate = dateKeys.reduce((oldest, key) => (key < oldest ? key : oldest))
  const today = todayInBuenosAires(now)
  const overdueCount = statusFilter === false
    ? dateKeys.filter((key) => key < today).length
    : 0
  const ratesResult = await getRatesForConversion()
  if (!ratesResult.ok) {
    return {
      count: rows.length,
      totalArs: null,
      oldestDate,
      overdueCount,
      conversionStatus: 'unavailable'
    }
  }

  return {
    count: rows.length,
    totalArs: sumMovementsByTypeInArs(rows, ratesResult.rates, Number(rows[0].idMovementType)),
    oldestDate,
    overdueCount,
    conversionStatus: 'ok'
  }
}

const fetchMovementsInRange = async (userId, startDate, endDate, extraWhere = {}) => {
  return Movement.findAll({
    attributes: ['amount', 'currencyCode', 'idMovementType', 'date', 'idCategory', 'detail'],
    where: {
      idUser: userId,
      date: { [Op.between]: [startDate, endDate] },
      ...extraWhere
    },
    raw: true
  })
}

const getAllMovements = async (req, res) => {
  const { page, size, search, type, status } = req.query
  const statusFilter = parseStatusFilter(status)
  try {
    const userId = getAuthenticatedUserId(req)
    const { limit, offset } = await getPagination(page, size)
    const condition = movementSearchClause(search)
    const condition2 = type ? { [Op.and]: [{ idMovementType: { [Op.eq]: `${type}` } }, { idUser: { [Op.eq]: userId } }] } : { [Op.and]: [{ idMovementType: { [Op.eq]: 1 } }, { idUser: { [Op.eq]: userId } }] }
    const andClauses = [condition, condition2]
    if (statusFilter !== null) andClauses.push(statusFilter ? paidStatusClause() : pendingStatusClause())
    const where = { [Op.and]: andClauses }
    const withCount = String(req.query.count) !== 'false'
    const listOptions = {
      attributes: ['id', 'date', 'detail', 'amount', 'currencyCode', 'status', 'reference'],
      include: [
        // The compact "latest N" read does not need who or what type it is.
        ...(withCount
          ? [
              { model: User, attributes: ['id', 'username'] },
              { model: MovementType, attributes: ['id', 'name'] }
            ]
          : []),
        { model: WayToPay, attributes: ['id', 'name'] },
        { model: Category, attributes: ['id', 'name', 'type'] }
      ],
      where,
      limit,
      offset,
      order: [['date', statusFilter === false ? 'ASC' : 'DESC']],
      raw: true
    }
    const movementsPromise = withCount
      ? Movement.findAndCountAll(listOptions)
      : Movement.findAll(listOptions).then((rows) => ({ rows }))
    const summaryPromise = statusFilter === null
      ? Promise.resolve(null)
      : Movement.findAll({
        attributes: ['amount', 'currencyCode', 'date', 'status', 'idMovementType'],
        where,
        raw: true
      })
    const [movements, summaryRows] = await Promise.all([movementsPromise, summaryPromise])
    const pageResult = withCount
      ? await PaginateData(movements, page, limit)
      : { dataRow: movements.rows }
    if (summaryRows) {
      pageResult.summary = await buildStatusSummary(summaryRows, statusFilter)
    }
    return pageResult
  } catch (error) {
    throw new Error(error)
  }
}
const getOneMovement = async (id, userId) => {
  try {
    const movement = await Movement.findByPk(id, {
      attributes: ['id', 'date', 'detail', 'amount', 'currencyCode', 'status', 'reference', 'notes', 'idUser'],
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
    const movementType = type ? Number(type) : 1
    const { startOfMonth, endOfMonth } = getMonth()
    const { startOfPreviousMonth, endOfPreviousMonth } = getPreviousMonth()

    const [currentMovements, previousMovements] = await Promise.all([
      fetchMovementsInRange(userId, startOfMonth, endOfMonth, { idMovementType: movementType }),
      fetchMovementsInRange(userId, startOfPreviousMonth, endOfPreviousMonth, { idMovementType: movementType })
    ])

    const ratesResult = await getRatesForConversion()
    if (!ratesResult.ok) {
      return {
        conversionStatus: 'unavailable',
        conversionMessage: 'No se pudieron calcular los totales convertidos.',
        quantityTotal: currentMovements.length,
        amountTotal: null,
        percentageChange: null
      }
    }

    const amountTotal = sumMovementsByTypeInArs(currentMovements, ratesResult.rates, movementType)
    const previousAmount = sumMovementsByTypeInArs(previousMovements, ratesResult.rates, movementType)

    return {
      conversionStatus: 'ok',
      quantityTotal: currentMovements.length,
      amountTotal,
      percentageChange: calculatePercentageChange(amountTotal, previousAmount),
      exchangeRates: ratesResult.exchangeRates
    }
  } catch (error) {
    throw new Error(error)
  }
}

const getLastIncome = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const condition = { [Op.and]: [{ idMovementType: { [Op.eq]: 1 } }, { idUser: { [Op.eq]: userId } }] }
  const lastIncome = await Movement.findAll({
    attributes: ['id', 'date', 'detail', 'amount', 'currencyCode'],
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
    attributes: ['id', 'date', 'detail', 'amount', 'currencyCode', 'status'],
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

const countByType = (movements, movementType) => {
  return movements.filter((movement) => movement.idMovementType === movementType).length
}

// The month at a glance: balance, income and expense, with how many movements
// make up each and how they compare with the month before. One request replaces
// what used to take balance plus one totals request per movement type.
const getBalance = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const { startOfMonth, endOfMonth, startOfPreviousMonth, endOfPreviousMonth } = resolvePeriod(req.query)

  try {
    const [currentMovements, previousMovements] = await Promise.all([
      fetchMovementsInRange(userId, startOfMonth, endOfMonth),
      fetchMovementsInRange(userId, startOfPreviousMonth, endOfPreviousMonth)
    ])
    const incomeQuantity = countByType(currentMovements, 1)
    const expenseQuantity = countByType(currentMovements, 2)

    const currentAggregate = await convertMovementsAggregate(currentMovements)
    if (currentAggregate.conversionStatus === 'unavailable') {
      return {
        conversionStatus: 'unavailable',
        conversionMessage: currentAggregate.conversionMessage,
        balance: null,
        income: null,
        expense: null,
        percentageChange: null,
        totals: {
          income: { amount: null, quantity: incomeQuantity, percentageChange: null },
          expense: { amount: null, quantity: expenseQuantity, percentageChange: null }
        }
      }
    }

    const ratesResult = await getRatesForConversion()
    const previousIncome = sumMovementsByTypeInArs(previousMovements, ratesResult.rates, 1)
    const previousExpense = sumMovementsByTypeInArs(previousMovements, ratesResult.rates, 2)
    const balancePrevious = previousIncome - previousExpense

    return {
      conversionStatus: 'ok',
      balance: currentAggregate.balance,
      income: currentAggregate.income,
      expense: currentAggregate.expense,
      percentageChange: calculatePercentageChange(currentAggregate.balance, balancePrevious, { useAbsDenominator: true }),
      totals: {
        income: {
          amount: currentAggregate.income,
          quantity: incomeQuantity,
          percentageChange: calculatePercentageChange(currentAggregate.income, previousIncome)
        },
        expense: {
          amount: currentAggregate.expense,
          quantity: expenseQuantity,
          percentageChange: calculatePercentageChange(currentAggregate.expense, previousExpense)
        }
      },
      exchangeRates: currentAggregate.exchangeRates
    }
  } catch (error) {
    throw new Error(error)
  }
}

const getTotalAmountForMonth = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const parsedYear = Number(req.query && req.query.year)
  const year = Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
    ? parsedYear
    : new Date().getFullYear()
  try {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ]
    const movements = await fetchMovementsInRange(
      userId,
      new Date(year, 0, 1),
      new Date(year, 11, 31, 23, 59, 59, 999)
    )
    const buckets = Array.from({ length: 12 }, () => [])
    movements.forEach((movement) => {
      const month = new Date(movement.date).getMonth()
      if (month >= 0 && month < 12) buckets[month].push(movement)
    })
    return buckets.map((monthMovements, month) => ({
      Mes: months[month],
      year,
      byCurrency: aggregateByCurrency(monthMovements)
    }))
  } catch (error) {
    throw new Error(error)
  }
}
const createMovement = async (movementData, userId) => {
  if (userId == null) {
    const error = new Error('Unauthorized')
    error.statusCode = 401
    throw error
  }
  const errors = await validateMovementData(movementData)
  if (Object.keys(errors).length > 0) {
    throw new Error(JSON.stringify(errors))
  }
  const currencyCode = resolveCurrencyCode(movementData.currencyCode)
  try {
    const movement = await Movement.create({
      date: movementData.date,
      detail: movementData.detail,
      amount: movementData.amount,
      currencyCode,
      idUser: userId,
      idMovementType: movementData.idMovementType,
      idWayToPay: movementData.idWayToPay,
      reference: movementData.reference,
      notes: movementData.notes,
      idCategory: movementData.idCategory,
      status: movementData.status,
      sourceChannel: movementData.sourceChannel || 'web'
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
    const updatePayload = { ...bodyData }
    if (updatePayload.currencyCode !== undefined) {
      updatePayload.currencyCode = resolveCurrencyCode(updatePayload.currencyCode)
    }
    const movementUpdated = await Movement.update(updatePayload, {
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
    let startDate
    let endDate
    if (month && year) {
      startDate = new Date(year, month - 1, 1)
      endDate = new Date(year, month, 0, 23, 59, 59, 999)
    } else {
      const { startOfMonth, endOfMonth } = getMonth()
      startDate = startOfMonth
      endDate = endOfMonth
    }

    const movements = await Movement.findAll({
      attributes: ['amount', 'currencyCode'],
      include: [{ model: Category, attributes: ['name'] }],
      where: {
        idMovementType: 2,
        idUser: userId,
        date: { [Op.between]: [startDate, endDate] }
      },
      raw: true,
      nest: true
    })

    const ratesResult = await getRatesForConversion()
    if (!ratesResult.ok) {
      return {
        conversionStatus: 'unavailable',
        conversionMessage: 'No se pudieron calcular los totales convertidos.',
        data: []
      }
    }

    const totalsByCategory = groupTotalsInArs(
      movements,
      (movement) => movement.Category?.name || 'Sin categoría',
      ratesResult.rates
    )

    const data = Object.entries(totalsByCategory).map(([category, amount]) => ({
      category,
      amount
    }))

    return {
      conversionStatus: 'ok',
      data,
      exchangeRates: ratesResult.exchangeRates
    }
  } catch (error) {
    throw new Error(error)
  }
}

const getMonthlyStats = async (req, res) => {
  const userId = getAuthenticatedUserId(req)
  const { startOfMonth, endOfMonth } = getMonth()

  try {
    const movements = await Movement.findAll({
      attributes: ['amount', 'currencyCode', 'idMovementType', 'date'],
      include: [{ model: Category, attributes: ['name'] }],
      where: {
        idUser: userId,
        date: { [Op.between]: [startOfMonth, endOfMonth] }
      },
      raw: true,
      nest: true
    })

    const ratesResult = await getRatesForConversion()
    if (!ratesResult.ok) {
      return {
        conversionStatus: 'unavailable',
        conversionMessage: 'No se pudieron calcular los totales convertidos.'
      }
    }

    const expenses = movements.filter((movement) => movement.idMovementType === 2)
    const incomes = movements.filter((movement) => movement.idMovementType === 1)
    const income = sumMovementsByTypeInArs(movements, ratesResult.rates, 1)
    const expense = sumMovementsByTypeInArs(movements, ratesResult.rates, 2)

    const categoryTotals = groupTotalsInArs(
      expenses,
      (movement) => movement.Category?.name || 'Sin categoría',
      ratesResult.rates
    )
    const dayTotals = groupTotalsInArs(
      expenses,
      (movement) => new Date(movement.date).toISOString().split('T')[0],
      ratesResult.rates
    )

    const categoryRanking = Object.entries(categoryTotals)
      .map(([categoryName, totalAmount]) => ({ categoryName, totalAmount }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5)

    const topCategory = categoryRanking[0] || { categoryName: 'N/A', totalAmount: 0 }
    const topDayEntry = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0]
    const topDay = topDayEntry
      ? { date: topDayEntry[0], totalAmount: topDayEntry[1] }
      : { date: null, totalAmount: 0 }

    return {
      conversionStatus: 'ok',
      topCategory,
      topDay,
      savingsPercentage: calculateSavingsPercentage(income, expense),
      categoryRanking,
      exchangeRates: ratesResult.exchangeRates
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
