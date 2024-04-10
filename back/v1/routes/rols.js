const express = require('express')
const router = express.Router()
const { roleController } = require('../../controllers')

/* GET users listing. */
router.get('/', roleController.getRols)
router.get('/permissions', roleController.getPermisisons)
router.get('/and-permissions', roleController.getRolsAndPermissions)
router.get('/:id', roleController.getOneRole)
router.post('/', roleController.createRole)
router.post('/assign-permission', roleController.assignPermission)
router.put('/:id', roleController.updateRole)
router.delete('/:id', roleController.deleteRole)
router.delete('/delete-permission/:idRol&:idPermission', roleController.deletePermission)

module.exports = router
