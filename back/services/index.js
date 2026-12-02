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
const walletPresetsService = require('./walletPresets')
const savingsService = require('./savings')
const userPreferencesService = require('./userPreferences')
const webauthnService = require('./webauthn')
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
  walletPresetsService,
  savingsService,
  userPreferencesService,
  webauthnService,
  pushService: require('./push') // Export pushService
}
