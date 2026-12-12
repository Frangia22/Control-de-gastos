const express = require('express')
const { wayToPayController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')
const router = express.Router()

router.get('/', checkToken, (req, res, next) => {
  res.set('Cache-Control', 'private, max-age=300')
  next()
}, wayToPayController.getAllPayments)
module.exports = router
