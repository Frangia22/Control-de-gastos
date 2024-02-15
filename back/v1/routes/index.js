const Express = require('express')
const app = Express()

const userRoutes = require('./users')

app.use('/users', userRoutes)

module.exports = app
