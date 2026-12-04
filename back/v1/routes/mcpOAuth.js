const express = require('express')
const mcpOAuthController = require('../../controllers/mcpOAuth')
const { optionalWebAuth } = require('../../helpers/optionalWebAuth')
const { checkToken } = require('../../helpers/tokengenator')

const router = express.Router()

router.get('/authorize', optionalWebAuth, mcpOAuthController.authorize)
router.post('/decision', checkToken, mcpOAuthController.decide)
router.post('/register', mcpOAuthController.register)
router.post('/token', mcpOAuthController.token)

module.exports = router
