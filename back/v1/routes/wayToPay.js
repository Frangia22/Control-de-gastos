const express = require('express')
const { wayToPayController } = require('../../controllers')
const router = express.Router()

router.get('/', wayToPayController.getAllPayments)
module.exports = router
