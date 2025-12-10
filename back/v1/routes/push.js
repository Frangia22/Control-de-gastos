const express = require('express')
const { pushController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')
const router = express.Router()

router.post('/subscribe', checkToken, pushController.subscribe)
router.post('/test', checkToken, pushController.sendTestNotification)
router.delete('/unsubscribe', checkToken, pushController.unsubscribe)
router.get('/vapid-public-key', pushController.getVapidPublicKey)

module.exports = router
