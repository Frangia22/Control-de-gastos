const express = require('express')
const { pushController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')
const { createIpRateLimit } = require('../../helpers/rateLimit')
const { getRedis } = require('../../helpers/redisClient')
const router = express.Router()
const testLimit = createIpRateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Demasiadas pruebas. Esperá un momento y volvé a intentar.',
  redis: getRedis(),
  prefix: 'rl:push:test'
})

router.post('/subscribe', checkToken, pushController.subscribe)
router.post('/test', checkToken, testLimit, pushController.sendTestNotification)
router.delete('/unsubscribe', checkToken, pushController.unsubscribe)
router.get('/vapid-public-key', pushController.getVapidPublicKey)

module.exports = router
