const express = require('express')
const { projectionsController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator')
const router = express.Router()

router.get('/', checkToken, projectionsController.getProjections)

module.exports = router
