const express = require('express')
const { authController } = require('../../controllers')
const { createIpRateLimit, createAccountRateLimit } = require('../../helpers/rateLimit')
const { getRedis } = require('../../helpers/redisClient')
const router = express.Router()

const redis = getRedis()
const loginMessage = 'Demasiados intentos. Esperá un momento y volvé a intentar.'
const resetMessage = 'Demasiados pedidos de restablecimiento. Esperá un momento y volvé a intentar.'

const loginIpLimit = createIpRateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: loginMessage,
  redis,
  prefix: 'rl:auth:ip'
})
const loginAccountLimit = createAccountRateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: loginMessage,
  redis,
  prefix: 'rl:auth:account',
  keyFromReq: (req) => req.body && (req.body.email || req.body.username)
})
const signUpLimit = createIpRateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: loginMessage,
  redis,
  prefix: 'rl:auth:signup'
})
const resetIpLimit = createIpRateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: resetMessage,
  redis,
  prefix: 'rl:auth:reset'
})
const resetAccountLimit = createAccountRateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: resetMessage,
  redis,
  prefix: 'rl:auth:reset-account',
  keyFromReq: (req) => req.body && req.body.email
})

router.use('/webauthn', require('./webauthn'))
router.get('/verify-token', authController.verifyToken)
router.post('/', loginIpLimit, loginAccountLimit, authController.signIn)
router.post('/sign-up', signUpLimit, authController.singUp)
router.post('/sing-up', signUpLimit, authController.singUp)
router.post('/forgot-password', resetIpLimit, resetAccountLimit, authController.sendEmailResetPassword)
router.post('/reset-password', resetIpLimit, authController.resetPassword)
module.exports = router
