const express = require('express')
const { userController } = require('../controllers')
const router = express.Router()

/* GET users listing. */
router.get('/', userController.getUsers)

module.exports = router
