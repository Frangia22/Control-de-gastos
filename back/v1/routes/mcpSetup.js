const express = require('express')
const { checkToken } = require('../../helpers/tokengenator')
const controller = require('../../controllers/mcpSetup')

const router = express.Router()

router.get('/', checkToken, controller.setup)

module.exports = router
