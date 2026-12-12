const express = require('express')
const mcpOAuthController = require('../../controllers/mcpOAuth')
const { optionalWebAuth } = require('../../helpers/optionalWebAuth')
const { checkToken } = require('../../helpers/tokengenator')
const { createIpRateLimit } = require('../../helpers/rateLimit')
const { getRedis } = require('../../helpers/redisClient')

const router = express.Router()
const oauthLimit = createIpRateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Demasiadas solicitudes. Esperá un momento y volvé a intentar.',
  redis: getRedis(),
  prefix: 'rl:oauth'
})

router.get('/authorize', oauthLimit, optionalWebAuth, mcpOAuthController.authorize)
router.post('/decision', checkToken, mcpOAuthController.decide)
router.post('/register', oauthLimit, mcpOAuthController.register)
router.post('/token', oauthLimit, mcpOAuthController.token)

module.exports = router
