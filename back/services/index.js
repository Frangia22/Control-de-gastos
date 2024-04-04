const userService = require('./users')
const movementsService = require('./movements')
const authService = require('./auth')
const wayToPaymentService = require('./wayToPay')
const roleService = require('./rols')
module.exports = {
  userService,
  movementsService,
  authService,
  roleService,
  wayToPaymentService
}
