const express = require('express')
const router = express.Router()
const { userController } = require('../../controllers')
const { checkToken, hasPermission } = require('../../helpers/tokengenator')
const { allowSelfOrPermission, stripPrivilegedUserFields } = require('../../helpers/userAccess')

router.get('/', checkToken, hasPermission('viewUsers'), userController.getUsers)
router.put('/status/:id', checkToken, hasPermission('updateUser'), userController.updateStatusUser)
router.get('/:id', checkToken, allowSelfOrPermission('viewUsers'), userController.getOneUser)
router.post('/', checkToken, hasPermission('createUser'), userController.createUser)
router.put('/:id', checkToken, allowSelfOrPermission('updateUser'), stripPrivilegedUserFields, userController.updateUser)
router.delete('/:id', checkToken, hasPermission('deleteUser'), userController.deleteUser)

module.exports = router
