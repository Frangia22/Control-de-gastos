const express = require('express')
const { authController } = require('../../controllers')
const router = express.Router()

router.use('/webauthn', require('./webauthn'))
router.get('/verify-token', authController.verifyToken)
router.post('/', authController.signIn)
router.post('/sing-up', authController.singUp)
/* Con POST router.post('/verify-token', authController.verifyToken) */
router.post('/reset-password', authController.sendEmailResetPassword)
router.post('/forgot-password', authController.resetPassword)
module.exports = router
