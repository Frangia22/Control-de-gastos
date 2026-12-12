const express = require('express')
const { movementsController } = require('../../controllers')
const { checkToken, hasPermission } = require('../../helpers/tokengenator')
const { legacyRoute } = require('../../helpers/legacyRoute')
const router = express.Router()

const view = [checkToken, hasPermission('viewMovements')]

router.get('/', ...view, movementsController.getAllMovements)
router.get('/summary', ...view, movementsController.getBalance)
router.get('/breakdown', ...view, movementsController.getBreakdown)
router.get('/movements-total-and-quantity', legacyRoute('/v1/movements/summary'), ...view, movementsController.getMovementTotalAndQuantity)
router.get('/balance', legacyRoute('/v1/movements/summary'), ...view, movementsController.getBalance)
router.get('/history-movements', ...view, movementsController.getHistoryMovements)
router.get('/last-income', legacyRoute('/v1/movements?type=1&size=5'), ...view, movementsController.getLastIncome)
router.get('/last-expense', legacyRoute('/v1/movements?type=2&size=5'), ...view, movementsController.getLastExpense)
router.get('/expenses-by-category', legacyRoute('/v1/movements/breakdown?by=category'), ...view, movementsController.getExpensesByCategory)
router.get('/monthly-stats', legacyRoute('/v1/movements/breakdown?by=day'), ...view, movementsController.getMonthlyStats)
router.get('/:id', checkToken, hasPermission('viewMovements'), movementsController.getOneMovement)
router.post('/', checkToken, movementsController.createMovement)
router.put('/:id', checkToken, movementsController.updateMovement)
router.delete('/:id', checkToken, movementsController.deleteMovement)
module.exports = router
