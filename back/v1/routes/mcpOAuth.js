const express = require('express')
const mcpOAuthController = require('../../controllers/mcpOAuth')
const { optionalWebAuth } = require('../../helpers/optionalWebAuth')

const router = express.Router()

router.get('/authorize', optionalWebAuth, mcpOAuthController.authorize)
router.post('/token', mcpOAuthController.token)

module.exports = router
