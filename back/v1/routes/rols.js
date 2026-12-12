const express = require('express')
const router = express.Router()
const { roleController } = require('../../controllers')
const { checkToken, hasPermission } = require('../../helpers/tokengenator')

router.get('/', checkToken, hasPermission('viewRols'), roleController.getRols)
router.get('/permissions', checkToken, hasPermission('viewPermissions'), roleController.getPermisisons)
router.get('/and-permissions', checkToken, hasPermission('viewRols'), roleController.getRolsAndPermissions)
router.get('/:id', checkToken, hasPermission('viewRols'), roleController.getOneRole)
router.post('/', checkToken, hasPermission('createRol'), roleController.createRole)
router.post('/assign-permission', checkToken, hasPermission('updateRol'), roleController.assignPermission)
router.put('/:id', checkToken, hasPermission('updateRol'), roleController.updateRole)
router.delete('/:idRol/permissions/:idPermission', checkToken, hasPermission('updateRol'), roleController.deletePermission)
router.delete('/:id', checkToken, hasPermission('deleteRol'), roleController.deleteRole)

module.exports = router
