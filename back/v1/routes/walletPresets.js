const express = require('express')
const { walletPresetsController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')

const router = express.Router()

router.get('/', checkToken, walletPresetsController.getAllWalletPresets)

module.exports = router
