const userService = require('./users')
const movementsService = require('./movements')
const authService = require('./auth')
const wayToPaymentService = require('./wayToPay')
const roleService = require('./rols')
const categoriesService = require('./categories')
const budgetsService = require('./budgets')
const currenciesService = require('./currencies')
const projectionsService = require('./projections')
const notificationsService = require('./notifications')
module.exports = {
  userService,
  movementsService,
  authService,
  roleService,
  wayToPaymentService,
  categoriesService,
  budgetsService,
  currenciesService,
  projectionsService,
  notificationsService,
  pushService: require('./push') // Export pushService
}
