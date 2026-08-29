const userController = require('./users')
const movementsController = require('./movements')
const authController = require('./auth')
const wayToPayController = require('./wayToPay')
const roleController = require('./rols')
const categoriesController = require('./categories')
const budgetsController = require('./budgets')
const currenciesController = require('./currencies')
const projectionsController = require('./projections')
const notificationsController = require('./notifications')
module.exports = {
  userController,
  movementsController,
  authController,
  roleController,
  wayToPayController,
  categoriesController,
  budgetsController,
  currenciesController,
  projectionsController,
  notificationsController,
  pushController: require('./push') // Export pushController
}
