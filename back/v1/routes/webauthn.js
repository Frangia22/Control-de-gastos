const express = require('express')
const { checkToken } = require('../../helpers/tokengenator')
const webauthnController = require('../../controllers/webauthn')
const { createIpRateLimit } = require('../../helpers/rateLimit')

const router = express.Router()

const authenticationRateLimit = createIpRateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Demasiados intentos. Esperá un momento y volvé a intentar.'
})

router.get('/config', webauthnController.getConfig)
router.post('/registration/options', checkToken, webauthnController.registrationOptions)
router.post('/registration/verify', checkToken, webauthnController.registrationVerify)
router.post('/authentication/options', authenticationRateLimit, webauthnController.authenticationOptions)
router.post('/authentication/verify', authenticationRateLimit, webauthnController.authenticationVerify)
router.get('/credentials', checkToken, webauthnController.listCredentials)
router.delete('/credentials/:id', checkToken, webauthnController.revokeCredential)

module.exports = router
module.exports.authenticationRateLimit = authenticationRateLimit
