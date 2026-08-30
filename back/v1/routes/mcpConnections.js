const express = require('express')
const { checkToken } = require('../../helpers/tokengenator')
const mcpOAuthController = require('../../controllers/mcpOAuth')

const router = express.Router()

router.get('/', checkToken, mcpOAuthController.listConnections)
router.delete('/:authorizationId', checkToken, mcpOAuthController.revokeConnection)

module.exports = router
