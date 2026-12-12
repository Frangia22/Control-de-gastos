const { Movement, Category, SentNotification } = require('../models')
const pushService = require('./push')
const { Op } = require('sequelize')
const moment = require('moment')
const { getAuthenticatedUserId } = require('../helpers/tenant')
const { getRatesForConversion } = require('../helpers/conversionContext')
const { groupTotalsInArs } = require('../helpers/movementAggregates')
const { pendingStatusClause } = require('../helpers/movementStatus')

const SPENDING_INCREASE_ALERT_PERCENT = 30
const PENDING_DAYS = 30

const monthRange = (offset) => ({
  start: moment().subtract(offset, 'months').startOf('month').toDate(),
  end: moment().subtract(offset, 'months').endOf('month').toDate()
})

// 1. A category whose spending grew more than 30% against last month. Both months
// come in one query each and are compared in ARS, so currencies are never added raw.
const spendingIncreaseAlerts = async (idUser, current, last) => {
  const categories = await Category.findAll({ where: { type: 'expense' } })
  if (categories.length === 0) return []

  const expenseWhere = (range) => ({
    idUser,
    idCategory: categories.map((category) => category.id),
    date: { [Op.between]: [range.start, range.end] }
  })
  const [currentRows, lastRows, ratesResult] = await Promise.all([
    Movement.findAll({ attributes: ['amount', 'currencyCode', 'idCategory'], where: expenseWhere(current), raw: true }),
    Movement.findAll({ attributes: ['amount', 'currencyCode', 'idCategory'], where: expenseWhere(last), raw: true }),
    getRatesForConversion()
  ])
  // Without rates the two months cannot be compared fairly: skip these alerts.
  if (!ratesResult.ok) return []

  const byCategory = (rows) => groupTotalsInArs(rows, (row) => row.idCategory, ratesResult.rates)
  const currentTotals = byCategory(currentRows)
  const lastTotals = byCategory(lastRows)

  const alerts = []
  for (const category of categories) {
    const lastMonthExpense = lastTotals[category.id] || 0
    if (lastMonthExpense <= 0) continue
    const currentMonthExpense = currentTotals[category.id] || 0
    const increase = ((currentMonthExpense - lastMonthExpense) / lastMonthExpense) * 100
    if (increase > SPENDING_INCREASE_ALERT_PERCENT) {
      alerts.push({
        type: 'alert',
        message: `Tu gasto en ${category.name} aumentó ${increase.toFixed(0)}% respecto al mes anterior.`,
        identifier: `budget_alert_${category.id}_${moment().format('YYYY-MM')}`,
        category: 'budget_alert'
      })
    }
  }
  return alerts
}

// 2. An income registered last month that has no match (same amount and category)
// this month. Both months are read once and matched in memory.
const missingIncomeAlerts = async (idUser, current, last) => {
  const incomesIn = (range, attributes) => Movement.findAll({
    attributes,
    where: { idUser, date: { [Op.between]: [range.start, range.end] } },
    include: [{ model: Category, attributes: ['name'], where: { type: 'income' } }]
  })
  const [lastMonthIncomes, currentMonthIncomes] = await Promise.all([
    incomesIn(last, ['id', 'amount', 'idCategory', 'date']),
    incomesIn(current, ['amount', 'idCategory'])
  ])
  const received = new Set(currentMonthIncomes.map((income) => `${Number(income.amount)}|${income.idCategory}`))

  const alerts = []
  for (const income of lastMonthIncomes) {
    if (received.has(`${Number(income.amount)}|${income.idCategory}`)) continue
    const dayOfMonth = moment(income.date).date()
    if (moment().date() > dayOfMonth) {
      alerts.push({
        type: 'warning',
        message: `Hay un ingreso de $${income.amount} (${income.Category.name}) que solías registrar el día ${dayOfMonth} y este mes no está.`,
        identifier: `missing_income_${income.id}_${moment().format('YYYY-MM')}`,
        category: 'missing_income'
      })
    }
  }
  return alerts
}

// 3. Movements still pending after 30 days. The app stores the pending state as
// several texts ('Pendiente', 'No pagado', '0', 'false'): use the shared clause.
const pendingMovementAlerts = async (idUser) => {
  const pendingMovementsCount = await Movement.count({
    where: {
      [Op.and]: [
        { idUser },
        { date: { [Op.lt]: moment().subtract(PENDING_DAYS, 'days').toDate() } },
        pendingStatusClause()
      ]
    }
  })
  if (pendingMovementsCount === 0) return []
  return [{
    type: 'info',
    message: `Tenés ${pendingMovementsCount} gastos 'pendientes' hace más de ${PENDING_DAYS} días.`,
    identifier: `pending_movements_${moment().format('YYYY-MM-DD')}`,
    category: 'pending_movements'
  }]
}

const buildNotifications = async (idUser) => {
  const current = monthRange(0)
  const last = monthRange(1)
  const [spending, income, pending] = await Promise.all([
    spendingIncreaseAlerts(idUser, current, last),
    missingIncomeAlerts(idUser, current, last),
    pendingMovementAlerts(idUser)
  ])
  return [...spending, ...income, ...pending]
}

// Read only: asking for the notifications never sends or stores anything.
const getNotifications = async (req) => {
  return buildNotifications(getAuthenticatedUserId(req))
}

const PUSH_TITLES = {
  alert: '⚠️ Alerta de Presupuesto',
  warning: '⚠️ Recordatorio',
  info: 'ℹ️ Información'
}

// The notification is marked as sent before the push goes out, so two runs at the
// same time cannot both send it. A unique (idUser, identifier) index backs this up.
const claimNotification = async (idUser, notification) => {
  const alreadySent = await SentNotification.findOne({
    where: { idUser, identifier: notification.identifier }
  })
  if (alreadySent) return false
  try {
    await SentNotification.create({
      idUser,
      category: notification.category,
      identifier: notification.identifier,
      sentAt: new Date()
    })
    return true
  } catch (error) {
    if (error && error.name === 'SequelizeUniqueConstraintError') return false
    throw error
  }
}

const dispatchNotifications = async (req) => {
  const idUser = getAuthenticatedUserId(req)
  const notifications = await buildNotifications(idUser)
  let sent = 0
  for (const notification of notifications) {
    if (!(await claimNotification(idUser, notification))) continue
    await pushService.sendPushNotification(idUser, {
      title: PUSH_TITLES[notification.type] || PUSH_TITLES.info,
      body: notification.message,
      icon: '/wallet.svg'
    })
    sent += 1
  }
  return { sent }
}

module.exports = {
  getNotifications,
  dispatchNotifications
}
