const express = require('express')
const { budgetsController } = require('../../controllers')
const { checkToken } = require('../../helpers/tokengenator') // Assuming this helper exists and is named correctly
const router = express.Router()

router.post('/', checkToken, budgetsController.createBudget)
router.get('/', checkToken, budgetsController.getBudgets)
router.get('/status', checkToken, budgetsController.getBudgetsStatus)
router.put('/:id', checkToken, budgetsController.updateBudget)
router.delete('/:id', checkToken, budgetsController.deleteBudget)

module.exports = router
