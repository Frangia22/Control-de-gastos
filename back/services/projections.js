const { Movement, sequelize } = require('../models')
const { Op } = require('sequelize')
const moment = require('moment')
const { convertMovementsAggregate } = require('../helpers/conversionContext')

const unavailableResult = (message) => ({
  conversionStatus: 'unavailable',
  conversionMessage: message,
  projections: []
})

const FIRST_DAY = new Date('1970-01-01')

// The database adds the amounts up per currency and type, so the service gets a
// handful of rows instead of every movement the user ever registered. Converting
// the sum is the same as converting each amount: the rate is a plain multiplier.
const readSums = (idUser, startDate, endDate) => {
  return Movement.findAll({
    where: {
      idUser,
      date: { [Op.between]: [startDate, endDate] }
    },
    attributes: [
      'currencyCode',
      'idMovementType',
      [sequelize.fn('SUM', sequelize.col('amount')), 'amount']
    ],
    group: ['currencyCode', 'idMovementType'],
    raw: true
  })
}

const getProjections = async (req) => {
  try {
    const idUser = req.user?.idUser
    if (!idUser) {
      return unavailableResult('Usuario no autenticado.')
    }

    const projections = []

    // The average monthly change is the net of the last three full months / 3, so
    // one read over the whole range gives the same number as three separate ones.
    const [recentSums, totalSums] = await Promise.all([
      readSums(
        idUser,
        moment().subtract(3, 'months').startOf('month').toDate(),
        moment().subtract(1, 'months').endOf('month').toDate()
      ),
      readSums(idUser, FIRST_DAY, moment().endOf('day').toDate())
    ])

    // One after the other on purpose: the first call fills the exchange rate cache
    // and the second reads it, instead of both asking the rate APIs at once.
    const recentAggregate = await convertMovementsAggregate(recentSums)
    const totalAggregate = await convertMovementsAggregate(totalSums)

    if (recentAggregate.conversionStatus === 'unavailable') {
      return unavailableResult(recentAggregate.conversionMessage)
    }
    if (totalAggregate.conversionStatus === 'unavailable') {
      return unavailableResult(totalAggregate.conversionMessage)
    }

    const averageChange = (Number(recentAggregate.balance) || 0) / 3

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
