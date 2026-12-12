const express = require('express')
const { notificationsController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')
const { createIpRateLimit } = require('../../helpers/rateLimit')
const { getRedis } = require('../../helpers/redisClient')
const router = express.Router()

const dispatchLimit = createIpRateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Demasiados envíos. Esperá un momento y volvé a intentar.',
  redis: getRedis(),
  prefix: 'rl:notifications:dispatch'
})

router.get('/', checkToken, notificationsController.getNotifications)
router.post('/dispatch', checkToken, dispatchLimit, notificationsController.dispatchNotifications)

module.exports = router
