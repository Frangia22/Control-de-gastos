const express = require('express')
const { userPreferencesController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')

const router = express.Router()

router.get('/dashboard', checkToken, userPreferencesController.getDashboardPreferences)
router.patch('/dashboard', checkToken, userPreferencesController.updateDashboardPreferences)

module.exports = router
