const express = require('express')
const { currenciesController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')

const router = express.Router()

router.get('/', checkToken, currenciesController.getAllCurrencies)

module.exports = router
