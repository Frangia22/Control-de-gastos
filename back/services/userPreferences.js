const { User } = require('../models')
const { getAuthenticatedUserId } = require('../helpers/tenant')

const getDashboardPreferences = async (req) => {
  const idUser = getAuthenticatedUserId(req)
  const user = await User.findByPk(idUser, {
    attributes: ['id', 'showSavingsTotalOnDashboard']
  })
  if (!user) {
    const error = new Error('Usuario no encontrado.')
    error.statusCode = 404
    throw error
  }
  return {
    showSavingsTotalOnDashboard: Boolean(user.showSavingsTotalOnDashboard)
  }
}

const updateDashboardPreferences = async (req, payload) => {
  const idUser = getAuthenticatedUserId(req)
  if (typeof payload.showSavingsTotalOnDashboard !== 'boolean') {
    const error = new Error('showSavingsTotalOnDashboard debe ser booleano.')
    error.statusCode = 400
    throw error
  }

  await User.update(
    { showSavingsTotalOnDashboard: payload.showSavingsTotalOnDashboard },
    { where: { id: idUser } }
  )

  return getDashboardPreferences(req)
}

module.exports = {
  getDashboardPreferences,
  updateDashboardPreferences
}
