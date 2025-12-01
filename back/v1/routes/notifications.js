const express = require('express')
const { notificationsController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')
const router = express.Router()

router.get('/', checkToken, notificationsController.getNotifications)

module.exports = router
