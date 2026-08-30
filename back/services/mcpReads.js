const { Op } = require('sequelize')
const { Movement, Category } = require('../models')
const { getAuthenticatedUserId } = require('../helpers/tenant')
const { getCurrentUtcMonthRange } = require('../helpers/utcMonthRange')
const conversionContext = require('../helpers/conversionContext')
const { sumMovementsByTypeInArs } = require('../helpers/movementAggregates')
const { convertAmountToArs } = require('../helpers/currencyConversion')
const { getMcpMessage } = require('../helpers/mcpMessages')
const savingsService = require('./savings')

const MOVEMENT_LIST_LIMIT = 20

async function listMovements (req) {
  const idUser = getAuthenticatedUserId(req)

  const totalCount = await Movement.count({ where: { idUser } })
  const movements = await Movement.findAll({
    where: { idUser },
    include: [{
      model: Category,
      attributes: ['name']
    }],
    order: [['date', 'DESC'], ['id', 'DESC']],
    limit: MOVEMENT_LIST_LIMIT
  })

  const items = movements.map((movement) => ({
    type: movement.idMovementType === 1 ? 'income' : 'expense',
    amount: movement.amount,
    currencyCode: movement.currencyCode,
    categoryName: movement.Category?.name || null,
    date: movement.date,
    detail: movement.detail || null
  }))

  return {
    items,
    truncated: totalCount > MOVEMENT_LIST_LIMIT,
    message: totalCount === 0
      ? getMcpMessage('EMPTY_MOVEMENTS')
      : totalCount > MOVEMENT_LIST_LIMIT
        ? getMcpMessage('MOVEMENTS_TRUNCATED')
        : undefined
  }
}

async function getMonthlySummary (req, params = {}) {
  if (params.month || params.year) {
    return {
      error: 'OUT_OF_SCOPE',
      message: 'En el MVP solo está disponible el mes calendario en curso (UTC).',
      period: getCurrentUtcMonthRange()
    }
  }

  const idUser = getAuthenticatedUserId(req)
  const period = getCurrentUtcMonthRange()
  const ratesResult = await conversionContext.getRatesForConversion()

  if (!ratesResult.ok) {
    return {
      error: 'CONVERSION_UNAVAILABLE',
      message: getMcpMessage('CONVERSION_UNAVAILABLE'),
      period: {
        timezone: 'UTC',
        year: period.year,
        month: period.month,
        label: `Mes ${period.month}/${period.year} (calendario UTC)`
      }
    }
  }

  const movements = await Movement.findAll({
    where: {
      idUser,
      date: { [Op.between]: [period.start, period.end] }
    },
    attributes: ['amount', 'currencyCode', 'idMovementType', 'idCategory'],
    include: [{
      model: Category,
      attributes: ['name']
    }],
    raw: true,
    nest: true
  })

  const income = sumMovementsByTypeInArs(movements, ratesResult.rates, 1)
  const expense = sumMovementsByTypeInArs(movements, ratesResult.rates, 2)

  const expensesByCategoryMap = new Map()
  movements
    .filter((movement) => movement.idMovementType === 2)
    .forEach((movement) => {
      const categoryName = movement.Category?.name || 'Sin categoría'
      const amountArs = convertAmountToArs(movement.amount, movement.currencyCode, ratesResult.rates)
      expensesByCategoryMap.set(
        categoryName,
        Number(((expensesByCategoryMap.get(categoryName) || 0) + amountArs).toFixed(2))
      )
    })

  return {
    period: {
      timezone: 'UTC',
      year: period.year,
      month: period.month,
      label: `Mes ${period.month}/${period.year} (calendario UTC)`
    },
    totalsArs: {
      income,
      expense,
      balance: Number((income - expense).toFixed(2))
    },
    expensesByCategory: Array.from(expensesByCategoryMap.entries()).map(([categoryName, amountArs]) => ({
      categoryName,
      amountArs
    })),
    message: getMcpMessage('MONTHLY_SUMMARY_UTC_NOTE')
  }
}

async function getSavingsTotalMcp (req) {
  const result = await savingsService.getSavingsTotal(req)

  if (result.conversionStatus !== 'ok') {
    return {
      savingsTotalArs: null,
      walletsCount: result.walletsCount || 0,
      conversionStatus: 'unavailable',
      message: result.conversionMessage || getMcpMessage('CONVERSION_UNAVAILABLE')
    }
  }

  return {
    savingsTotalArs: result.savingsTotalArs ?? 0,
    walletsCount: result.walletsCount ?? 0,
    conversionStatus: 'ok',
    message: getMcpMessage('SAVINGS_TOTAL_OK')
  }
}

module.exports = {
  listMovements,
  getMonthlySummary,
  getSavingsTotalMcp
}
