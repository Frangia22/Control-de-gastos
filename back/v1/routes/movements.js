const express = require('express')
const { movementsController } = require('../../controllers')
const router = express.Router()

router.get('/', movementsController.getAllMovements)
router.get('/income', movementsController.getMovementTotalAndQuantity)
router.get('/:id', movementsController.getOneMovement)
router.post('/', movementsController.createMovement)
router.put('/:id', movementsController.updateMovement)
router.delete('/:id', movementsController.deleteMovement)
module.exports = router
