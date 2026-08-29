const { userPreferencesService } = require('../services')

const handleError = (res, error) => {
  const status = error.statusCode || 500
  res.status(status).json({ error: error.message || 'Error interno del servidor' })
}

const getDashboardPreferences = async (req, res) => {
  try {
    const preferences = await userPreferencesService.getDashboardPreferences(req)
    res.status(200).json(preferences)
  } catch (error) {
    handleError(res, error)
  }
}

const updateDashboardPreferences = async (req, res) => {
  try {
    const preferences = await userPreferencesService.updateDashboardPreferences(req, req.body)
    res.status(200).json(preferences)
  } catch (error) {
    handleError(res, error)
  }
}

module.exports = {
  getDashboardPreferences,
  updateDashboardPreferences
}
