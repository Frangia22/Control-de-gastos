const userService = require('./users')
const movementsService = require('./movements')
const authService = require('./auth')
const wayToPaymentService = require('./wayToPay')
const roleService = require('./rols')
const categoriesService = require('./categories')
module.exports = {
  userService,
  movementsService,
  authService,
  roleService,
  wayToPaymentService,
  categoriesService
}
