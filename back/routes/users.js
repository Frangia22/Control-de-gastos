const express = require('express')
const router = express.Router()
const { userController } = require('../controllers')

/* GET users listing. */
router.get('/', userController.getUsers)
router.post('/', userController.createUser)

module.exports = router
