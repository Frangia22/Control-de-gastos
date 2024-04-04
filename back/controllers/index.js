const userController = require('./users')
const movementsController = require('./movements')
const authController = require('./auth')
const wayToPayController = require('./wayToPay')
const roleController = require('./rols')
module.exports = {
  userController,
  movementsController,
  authController,
  roleController,
  wayToPayController
}
