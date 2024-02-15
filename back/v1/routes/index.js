const Express = require('express')
const app = Express()

const userRoutes = require('./users')
const movementRoutes = require('./movements')

app.use('/users', userRoutes)
app.use('/movements', movementRoutes)

module.exports = app
