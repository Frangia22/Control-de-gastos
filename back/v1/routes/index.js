const Express = require('express')
const app = Express()

const userRoutes = require('./users')
const movementRoutes = require('./movements')
const authRoutes = require('./auth')

app.use('/users', userRoutes)
app.use('/movements', movementRoutes)
app.use('/auth', authRoutes)

module.exports = app
