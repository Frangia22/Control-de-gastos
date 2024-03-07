const express = require('express')
const { movementsController } = require('../../controllers')
const router = express.Router()

router.get('/', movementsController.getAllMovements)
router.get('/movements-total-and-quantity', movementsController.getMovementTotalAndQuantity)
router.get('/balance', movementsController.getBalance)
router.get('/last-income', movementsController.getLastIncome)
router.get('/last-expense', movementsController.getLastExpense)
router.get('/:id', movementsController.getOneMovement)
router.post('/', movementsController.createMovement)
router.put('/:id', movementsController.updateMovement)
router.delete('/:id', movementsController.deleteMovement)
module.exports = router
