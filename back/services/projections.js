const { Movement } = require('../models')
const { Op } = require('sequelize')
const moment = require('moment')
const { convertMovementsAggregate } = require('../helpers/conversionContext')

const unavailableResult = (message) => ({
  conversionStatus: 'unavailable',
  conversionMessage: message,
  projections: []
})

const sumNetBalanceArs = async (idUser, startDate, endDate) => {
  const movements = await Movement.findAll({
    where: {
      idUser,
      date: { [Op.between]: [startDate, endDate] }
    },
    attributes: ['amount', 'currencyCode', 'idMovementType'],
    raw: true
  })

  return convertMovementsAggregate(movements)
}

const getProjections = async (req) => {
  try {
    const idUser = req.user?.idUser
    if (!idUser) {
      return unavailableResult('Usuario no autenticado.')
    }

    const projections = []
    let totalBalanceChange = 0

    for (let i = 1; i <= 3; i++) {
      const startOfMonth = moment().subtract(i, 'months').startOf('month').toDate()
      const endOfMonth = moment().subtract(i, 'months').endOf('month').toDate()
      const monthAggregate = await sumNetBalanceArs(idUser, startOfMonth, endOfMonth)

      if (monthAggregate.conversionStatus === 'unavailable') {
        return unavailableResult(monthAggregate.conversionMessage)
      }

      totalBalanceChange += Number(monthAggregate.balance) || 0
    }

    const averageChange = totalBalanceChange / 3
    const totalAggregate = await sumNetBalanceArs(
      idUser,
      new Date('1970-01-01'),
      moment().endOf('day').toDate()
    )

    if (totalAggregate.conversionStatus === 'unavailable') {
      return unavailableResult(totalAggregate.conversionMessage)
    }

    let currentBalance = Number(totalAggregate.balance) || 0

    for (let i = 1; i <= 3; i++) {
      const projectedDate = moment().add(i, 'months').format('MMMM YYYY')
      currentBalance += averageChange
      projections.push({
        month: projectedDate,
        projectedBalance: Number(currentBalance.toFixed(2)),
        averageChange: Number(averageChange.toFixed(2))
      })
    }

    return {
      conversionStatus: 'ok',
      projections
    }
  } catch (error) {
    console.error('Error calculating projections', error)
    return unavailableResult('No se pudieron calcular las proyecciones.')
  }
}

module.exports = {
  getProjections
}
