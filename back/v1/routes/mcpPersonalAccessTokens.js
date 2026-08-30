const express = require('express')
const { checkToken } = require('../../helpers/tokengenator')
const controller = require('../../controllers/mcpPersonalAccessTokens')

const router = express.Router()

router.post('/', checkToken, controller.createToken)
router.get('/', checkToken, controller.listTokens)
router.delete('/:tokenId', checkToken, controller.revokeToken)

module.exports = router
