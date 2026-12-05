const { Op } = require('sequelize')
const { paidStatusClause, pendingStatusClause, paymentStatusOf } = require('../helpers/movementStatus')
const { Movement, Category, WayToPay, Budget, WalletTransaction, UserWallet } = require('../models')
const { getAuthenticatedUserId } = require('../helpers/tenant')
const { resolveUtcPeriod, getUtcMonthRange } = require('../helpers/utcMonthRange')
const conversionContext = require('../helpers/conversionContext')
const { sumMovementsByTypeInArs } = require('../helpers/movementAggregates')
const { convertAmountToArs } = require('../helpers/currencyConversion')
const { getMcpMessage } = require('../helpers/mcpMessages')
const { isValidCurrencyCode } = require('../helpers/currencyValidation')
const { resolveWallet } = require('./mcpEntityResolver')
const savingsService = require('./savings')

const MOVEMENT_LIST_LIMIT = 20
const MOVEMENT_LIST_MAX = 100
const WALLET_TX_DEFAULT = 20
const WALLET_TX_MAX = 50

function periodPayload (period) {
  return {
    timezone: 'UTC',
    year: period.year,
    month: period.month,
    label: `Mes ${period.month}/${period.year} (calendario UTC)`
  }
}

function invalidPeriod (resolved) {
  return { error: resolved.error, message: resolved.message }
}

function clampLimit (value, fallback, max) {
  const parsed = value === undefined ? fallback : Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) return fallback
  return Math.min(parsed, max)
}

function clampOffset (value) {
  const parsed = value === undefined ? 0 : Number(value)
  if (!Number.isInteger(parsed) || parsed < 0) return 0
  return parsed
}

function expensesByCategory (movements, rates) {
  const totals = new Map()
  movements
    .filter((movement) => movement.idMovementType === 2)
    .forEach((movement) => {
      const categoryName = movement.Category?.name || 'Sin categoría'
      const amountArs = convertAmountToArs(movement.amount, movement.currencyCode, rates)
      totals.set(
        categoryName,
        Number(((totals.get(categoryName) || 0) + amountArs).toFixed(2))
      )
    })
  return Array.from(totals.entries()).map(([categoryName, amountArs]) => ({
    categoryName,
    amountArs
  }))
}

function totalsFromMovements (movements, ratesResult) {
  if (!ratesResult.ok) {
    return { income: null, expense: null, balance: null }
  }
  const income = sumMovementsByTypeInArs(movements, ratesResult.rates, 1)
  const expense = sumMovementsByTypeInArs(movements, ratesResult.rates, 2)
  return {
    income,
    expense,
    balance: Number((income - expense).toFixed(2))
  }
}

async function listMovements (req, params = {}) {
  const idUser = getAuthenticatedUserId(req)
  if (params.type && params.type !== 'income' && params.type !== 'expense') {
    return { error: 'INVALID_FILTER', message: 'El tipo tiene que ser income o expense.' }
  }
  if (params.currencyCode != null && String(params.currencyCode).trim() !== '') {
    const currencyCode = String(params.currencyCode).trim()
    if (!isValidCurrencyCode(currencyCode)) {
      return { error: 'INVALID_CURRENCY', message: getMcpMessage('INVALID_CURRENCY') }
    }
    params = { ...params, currencyCode }
  }

  const where = { idUser }
  if (params.categoryName) {
    const categories = await Category.findAll({ attributes: ['id', 'name'], raw: true })
    const match = categories.find((category) => category.name.toLowerCase() === String(params.categoryName).trim().toLowerCase())
    if (!match) {
      return {
        items: [],
        truncated: false,
        totalCount: 0,
        totalsArs: { income: 0, expense: 0 },
        message: `No encontramos una categoría llamada «${String(params.categoryName).trim()}».`
      }
    }
    where.idCategory = match.id
  }

  if (params.type === 'income') where.idMovementType = 1
  if (params.type === 'expense') where.idMovementType = 2
  if (typeof params.status === 'boolean') {
    where[Op.and] = [params.status ? paidStatusClause() : pendingStatusClause()]
  }
  if (params.currencyCode) where.currencyCode = String(params.currencyCode).trim()
  if (params.from || params.to) {
    where.date = {}
    if (params.from) where.date[Op.gte] = new Date(params.from)
    if (params.to) where.date[Op.lte] = new Date(params.to)
  }

  const include = [{
    model: Category,
    attributes: ['name']
  }]

  const limit = clampLimit(params.limit, MOVEMENT_LIST_LIMIT, MOVEMENT_LIST_MAX)
  const offset = clampOffset(params.offset)
  const totalCount = await Movement.count({ where })
  if (totalCount === 0) {
    return {
      items: [],
      truncated: false,
      totalCount: 0,
      totalsArs: { income: 0, expense: 0 },
      message: getMcpMessage('EMPTY_MOVEMENTS')
    }
  }

  const movements = await Movement.findAll({
    where,
    include,
    order: [['date', 'DESC'], ['id', 'DESC']],
    limit,
    offset
  })
  const aggregateRows = await Movement.findAll({
    where,
    include,
    attributes: ['amount', 'currencyCode', 'idMovementType']
  })

  const ratesResult = await conversionContext.getRatesForConversion()
  const totals = totalsFromMovements(aggregateRows, ratesResult)
  const items = movements.map((movement) => ({
    id: movement.id,
    type: movement.idMovementType === 1 ? 'income' : 'expense',
    amount: movement.amount,
    currencyCode: movement.currencyCode,
    categoryName: movement.Category?.name || null,
    date: movement.date,
    detail: movement.detail || null,
    status: paymentStatusOf(movement.status),
    reference: movement.reference || null,
    notes: movement.notes || null
  }))

  let message
  if (!ratesResult.ok) message = getMcpMessage('CONVERSION_UNAVAILABLE')
  else if (totalCount === 0) message = getMcpMessage('EMPTY_MOVEMENTS')
  else if (totalCount > offset + items.length) message = getMcpMessage('MOVEMENTS_TRUNCATED')

  return {
    items,
    truncated: totalCount > offset + limit,
    totalCount,
    totalsArs: { income: totals.income, expense: totals.expense },
    ...(message ? { message } : {})
  }
}

async function summarizePeriod (req, period) {
  const idUser = getAuthenticatedUserId(req)
  const ratesResult = await conversionContext.getRatesForConversion()
  if (!ratesResult.ok) {
    return {
      error: 'CONVERSION_UNAVAILABLE',
      message: getMcpMessage('CONVERSION_UNAVAILABLE'),
      period: periodPayload(period)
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

  const totals = totalsFromMovements(movements, ratesResult)
  return {
    period: periodPayload(period),
    totalsArs: {
      income: totals.income,
      expense: totals.expense,
      balance: totals.balance
    },
    expensesByCategory: expensesByCategory(movements, ratesResult.rates),
    message: getMcpMessage('MONTHLY_SUMMARY_UTC_NOTE')
  }
}

const MAX_BREAKDOWN_DAYS = 366

function parseBreakdownBound (value, edge) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value))
  if (match) {
    const year = Number(match[1])
    const month = Number(match[2])
    const day = Number(match[3])
    const date = edge === 'end'
      ? new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999))
      : new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0))
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      return null
    }
    return date
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function resolveBreakdownRange (params, now = new Date()) {
  const current = getUtcMonthRange(now)
  const hasFrom = params.from != null && String(params.from).trim() !== ''
  const hasTo = params.to != null && String(params.to).trim() !== ''
  const from = hasFrom ? parseBreakdownBound(params.from, 'start') : current.start
  const to = hasTo ? parseBreakdownBound(params.to, 'end') : current.end
  if (!from || !to || from.getTime() > to.getTime()) {
    return { ok: false, error: 'INVALID_PERIOD', message: 'El rango de fechas no es válido.' }
  }
  if (hasFrom || hasTo) {
    const startDay = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate())
    const endDay = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate())
    const inclusiveDays = Math.round((endDay - startDay) / 86400000) + 1
    if (inclusiveDays > MAX_BREAKDOWN_DAYS) {
      return { ok: false, error: 'INVALID_PERIOD', message: 'El rango no puede pasar de 366 días.' }
    }
  }
  return { ok: true, from, to }
}

function categoryBreakdown (movements, ratesResult) {
  const grouped = new Map()
  movements.forEach((movement) => {
    const categoryName = movement.Category?.name || 'Sin categoría'
    const current = grouped.get(categoryName) || { categoryName, amountArs: 0, count: 0 }
    current.count += 1
    if (ratesResult.ok) {
      current.amountArs = Number((current.amountArs + convertAmountToArs(
        movement.amount,
        movement.currencyCode,
        ratesResult.rates
      )).toFixed(2))
    }
    grouped.set(categoryName, current)
  })

  const rows = Array.from(grouped.values())
  const total = rows.reduce((sum, row) => sum + row.amountArs, 0)
  const items = rows
    .map((row) => ({
      categoryName: row.categoryName,
      amountArs: ratesResult.ok ? row.amountArs : null,
      percentage: ratesResult.ok ? (total === 0 ? 0 : Number(((row.amountArs / total) * 100).toFixed(1))) : null,
      count: row.count
    }))
    .sort((left, right) => (right.amountArs || 0) - (left.amountArs || 0))

  return {
    items,
    totalsArs: {
      amount: ratesResult.ok ? Number(total.toFixed(2)) : null,
      count: rows.reduce((sum, row) => sum + row.count, 0)
    }
  }
}

async function getCategoryBreakdown (req, params = {}) {
  const idUser = getAuthenticatedUserId(req)
  const type = params.type || 'expense'
  if (type !== 'income' && type !== 'expense') {
    return { error: 'INVALID_FILTER', message: 'El tipo tiene que ser income o expense.' }
  }

  const range = resolveBreakdownRange(params)
  if (!range.ok) return { error: range.error, message: range.message }

  const ratesResult = await conversionContext.getRatesForConversion()
  const movements = await Movement.findAll({
    where: {
      idUser,
      idMovementType: type === 'income' ? 1 : 2,
      date: { [Op.between]: [range.from, range.to] }
    },
    attributes: ['amount', 'currencyCode', 'idMovementType', 'idCategory'],
    include: [{ model: Category, attributes: ['name'] }]
  })
  const breakdown = categoryBreakdown(movements, ratesResult)

  return {
    range: {
      from: range.from.toISOString(),
      to: range.to.toISOString(),
      timezone: 'UTC'
    },
    type,
    conversionStatus: ratesResult.ok ? 'ok' : 'unavailable',
    items: breakdown.items,
    totalsArs: breakdown.totalsArs,
    ...(ratesResult.ok ? {} : { message: getMcpMessage('CONVERSION_UNAVAILABLE') })
  }
}

async function getMonthlySummary (req, params = {}) {
  const resolved = resolveUtcPeriod(params)
  if (!resolved.ok) return invalidPeriod(resolved)
  return summarizePeriod(req, resolved.period)
}

async function getYearSummary (req, params = {}) {
  const idUser = getAuthenticatedUserId(req)
  const current = resolveUtcPeriod({})
  const year = params.year === undefined ? current.period.year : Number(params.year)
  if (!Number.isInteger(year) || year < 1000 || year > 9999) {
    return { error: 'INVALID_PERIOD', message: 'Indicá un año válido.' }
  }
  if (year > current.period.year) {
    return { error: 'INVALID_PERIOD', message: 'Ese año todavía no está disponible.' }
  }

  const ratesResult = await conversionContext.getRatesForConversion()
  const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0))
  const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999))
  const movements = ratesResult.ok
    ? await Movement.findAll({
      where: { idUser, date: { [Op.between]: [start, end] } },
      attributes: ['amount', 'currencyCode', 'idMovementType', 'date'],
      raw: true
    })
    : []

  const months = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    income: ratesResult.ok ? 0 : null,
    expense: ratesResult.ok ? 0 : null,
    balance: ratesResult.ok ? 0 : null
  }))

  if (ratesResult.ok) {
    movements.forEach((movement) => {
      const monthIndex = new Date(movement.date).getUTCMonth()
      const bucket = months[monthIndex]
      const amountArs = convertAmountToArs(movement.amount, movement.currencyCode, ratesResult.rates)
      if (movement.idMovementType === 1) bucket.income = Number((bucket.income + amountArs).toFixed(2))
      if (movement.idMovementType === 2) bucket.expense = Number((bucket.expense + amountArs).toFixed(2))
      bucket.balance = Number((bucket.income - bucket.expense).toFixed(2))
    })
  }

  const totals = ratesResult.ok
    ? months.reduce((acc, month) => ({
      income: Number((acc.income + month.income).toFixed(2)),
      expense: Number((acc.expense + month.expense).toFixed(2))
    }), { income: 0, expense: 0 })
    : { income: null, expense: null }

  return {
    year,
    months,
    totalsArs: {
      income: totals.income,
      expense: totals.expense,
      balance: totals.income == null ? null : Number((totals.income - totals.expense).toFixed(2))
    },
    ...(ratesResult.ok ? {} : { message: getMcpMessage('CONVERSION_UNAVAILABLE') })
  }
}

async function getBudgetStatus (req, params = {}) {
  const resolved = resolveUtcPeriod(params)
  if (!resolved.ok) return invalidPeriod(resolved)

  const idUser = getAuthenticatedUserId(req)
  const budgets = await Budget.findAll({
    where: { idUser },
    include: [{ model: Category, attributes: ['name'] }]
  })
  const ratesResult = await conversionContext.getRatesForConversion()
  const expenses = await Movement.findAll({
    attributes: ['amount', 'currencyCode', 'idCategory'],
    where: {
      idUser,
      idMovementType: 2,
      date: { [Op.between]: [resolved.period.start, resolved.period.end] }
    },
    raw: true
  })

  return {
    period: {
      timezone: 'UTC',
      year: resolved.period.year,
      month: resolved.period.month
    },
    conversionStatus: ratesResult.ok ? 'ok' : 'unavailable',
    ...(ratesResult.ok ? {} : { message: getMcpMessage('CONVERSION_UNAVAILABLE') }),
    budgets: budgets.map((budget) => {
      const spent = ratesResult.ok
        ? expenses
          .filter((expense) => expense.idCategory === budget.idCategory)
          .reduce((total, expense) => total + convertAmountToArs(expense.amount, expense.currencyCode, ratesResult.rates), 0)
        : null
      const spentArs = spent == null ? null : Number(spent.toFixed(2))
      return {
        categoryName: budget.Category?.name || 'Sin categoría',
        budgetArs: budget.amount,
        spentArs,
        remainingArs: spentArs == null ? null : Number((budget.amount - spentArs).toFixed(2)),
        percentage: spentArs == null || !(budget.amount > 0) ? null : Number(((spentArs / budget.amount) * 100).toFixed(2))
      }
    })
  }
}

async function listCategories (req, params = {}) {
  getAuthenticatedUserId(req)
  const where = {}
  if (params.type) {
    if (params.type !== 'income' && params.type !== 'expense') {
      return { error: 'INVALID_FILTER', message: 'El tipo tiene que ser income o expense.' }
    }
    where.type = params.type
  }
  const categories = await Category.findAll({
    where,
    attributes: ['id', 'name', 'type'],
    order: [['name', 'ASC']],
    raw: true
  })
  return { items: categories }
}

async function listWaysToPay (req) {
  getAuthenticatedUserId(req)
  const ways = await WayToPay.findAll({
    where: { status: true },
    attributes: ['id', 'name'],
    order: [['name', 'ASC']],
    raw: true
  })
  return { items: ways }
}

async function listWallets (req) {
  const wallets = await savingsService.listWallets(req)
  return {
    items: wallets.map((wallet) => ({
      id: wallet.id,
      name: wallet.name,
      balances: wallet.balances
    }))
  }
}

async function listWalletTransactions (req, params = {}) {
  const idUser = getAuthenticatedUserId(req)
  const where = { idUser }
  if (params.walletName) {
    const wallet = await resolveWallet(idUser, params.walletName)
    if (wallet.error) return wallet.error
    where.idUserWallet = wallet.id
  }

  const rows = await WalletTransaction.findAll({
    where,
    include: [{ model: UserWallet, attributes: ['name'] }],
    order: [['date', 'DESC'], ['id', 'DESC']],
    limit: clampLimit(params.limit, WALLET_TX_DEFAULT, WALLET_TX_MAX)
  })

  return {
    items: rows.map((row) => ({
      walletName: row.UserWallet?.name || null,
      type: row.type,
      amount: row.amount,
      currencyCode: row.currencyCode,
      date: row.date,
      notes: row.notes || null
    }))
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
  getCategoryBreakdown,
  getYearSummary,
  getBudgetStatus,
  listCategories,
  listWaysToPay,
  listWallets,
  listWalletTransactions,
  getSavingsTotalMcp
}
