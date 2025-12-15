const { Movement, Category, SentNotification } = require('../models')
const pushService = require('./push') // Import pushService
const { Op } = require('sequelize')
const moment = require('moment')

const getNotifications = async (req) => {
  try {
    const { idUser } = req.user
    const notifications = []
    const startOfCurrentMonth = moment().startOf('month').toDate()
    const endOfCurrentMonth = moment().endOf('month').toDate()
    const startOfLastMonth = moment().subtract(1, 'months').startOf('month').toDate()
    const endOfLastMonth = moment().subtract(1, 'months').endOf('month').toDate()

    // ... (previous code)

    // 1. Spending increases (>30% vs last month) per category
    const categories = await Category.findAll({ where: { type: 'expense' } })

    for (const category of categories) {
      const currentMonthExpense = await Movement.sum('amount', {
        where: {
          idUser,
          idCategory: category.id,
          date: { [Op.between]: [startOfCurrentMonth, endOfCurrentMonth] }
        }
      }) || 0

      const lastMonthExpense = await Movement.sum('amount', {
        where: {
          idUser,
          idCategory: category.id,
          date: { [Op.between]: [startOfLastMonth, endOfLastMonth] }
        }
      }) || 0

      if (lastMonthExpense > 0) {
        const increase = ((currentMonthExpense - lastMonthExpense) / lastMonthExpense) * 100
        if (increase > 30) {
          notifications.push({
            type: 'alert',
            message: `Tu gasto en ${category.name} aumentó ${increase.toFixed(0)}% respecto al mes anterior.`,
            identifier: `budget_alert_${category.id}_${moment().format('YYYY-MM')}`,
            category: 'budget_alert'
          })
        }
      }
    }

    // 2. Missing recurring incomes
    const lastMonthIncomes = await Movement.findAll({
      where: {
        idUser,
        date: { [Op.between]: [startOfLastMonth, endOfLastMonth] }
      },
      include: [{ model: Category, where: { type: 'income' } }]
    })

    for (const income of lastMonthIncomes) {
      const similarIncome = await Movement.findOne({
        where: {
          idUser,
          amount: income.amount,
          idCategory: income.idCategory,
          date: { [Op.between]: [startOfCurrentMonth, endOfCurrentMonth] }
        }
      })

      if (!similarIncome) {
        const dayOfMonth = moment(income.date).date()
        if (moment().date() > dayOfMonth) {
          notifications.push({
            type: 'warning',
            message: `Hay un ingreso de $${income.amount} (${income.Category.name}) que solías registrar el día ${dayOfMonth} y este mes no está.`,
            identifier: `missing_income_${income.id}_${moment().format('YYYY-MM')}`,
            category: 'missing_income'
          })
        }
      }
    }

    // 3. Pending movements
    const pendingMovementsCount = await Movement.count({
      where: {
        idUser,
        status: 'Pendiente',
        date: {
          [Op.lt]: moment().subtract(30, 'days').toDate()
        }
      }
    })

    if (pendingMovementsCount > 0) {
      notifications.push({
        type: 'info',
        message: `Tenés ${pendingMovementsCount} gastos 'pendientes' hace más de 30 días.`,
        identifier: `pending_movements_${moment().format('YYYY-MM-DD')}`,
        category: 'pending_movements'
      })
    }

    // Send push for high priority notifications AND check for duplicates
    if (notifications.length > 0) {
      const urgentNotifications = notifications.filter(n => n.type === 'alert' || n.type === 'warning' || n.type === 'info')
      for (const notification of urgentNotifications) {
        // Check if already sent
        const alreadySent = await SentNotification.findOne({
          where: {
            idUser,
            identifier: notification.identifier
          }
        })

        if (!alreadySent) {
          await pushService.sendPushNotification(idUser, {
            title: notification.type === 'alert' ? '⚠️ Alerta de Presupuesto' : (notification.type === 'warning' ? '⚠️ Recordatorio' : 'ℹ️ Información'),
            body: notification.message,
            icon: '/wallet.svg'
          })

          // Mark as sent
          await SentNotification.create({
            idUser,
            category: notification.category,
            identifier: notification.identifier,
            sentAt: new Date()
          })
        }
      }
    }

    return notifications
  } catch (error) {
    throw new Error(error)
  }
}

module.exports = {
  getNotifications
}
