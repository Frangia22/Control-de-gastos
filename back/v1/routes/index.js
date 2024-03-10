const Express = require('express')
const app = Express()

const userRoutes = require('./users')
const movementRoutes = require('./movements')
const authRoutes = require('./auth')
const wayToPaymentRoutes = require('./wayToPay')

app.use('/users', userRoutes)
app.use('/movements', movementRoutes)
app.use('/auth', authRoutes)
app.use('/way-to-pay', wayToPaymentRoutes)

module.exports = app
