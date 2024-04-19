const express = require('express')
const router = express.Router()
const { userController } = require('../../controllers')
const { checkToken, hasPermission } = require('../../helpers/tokengenator')

/* GET users listing. */
router.get('/', checkToken, hasPermission('viewUsers'), userController.getUsers)
router.get('/:id', userController.getOneUser)
router.get('/rols', userController.getRols)
router.post('/', userController.createUser)
router.put('/:id', userController.updateUser)
router.put('/status/:id', checkToken, hasPermission('updateUser'), userController.updateStatusUser)
router.delete('/:id', userController.deleteUser)

module.exports = router
