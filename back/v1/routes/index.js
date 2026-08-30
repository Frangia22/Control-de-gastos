const Express = require('express')
const app = Express()

const userRoutes = require('./users')
const movementRoutes = require('./movements')
const authRoutes = require('./auth')
const wayToPaymentRoutes = require('./wayToPay')
const roleRoutes = require('./rols')
const categoriesRoutes = require('./categories')

app.use('/users', userRoutes)
app.use('/movements', movementRoutes)
app.use('/auth', authRoutes)
app.use('/rols', roleRoutes)
app.use('/way-to-pay', wayToPaymentRoutes)
app.use('/categories', categoriesRoutes)
app.use('/currencies', require('./currencies'))
app.use('/wallet-presets', require('./walletPresets'))
app.use('/savings', require('./savings'))
app.use('/users/preferences', require('./userPreferences'))
app.use('/mcp/oauth', require('./mcpOAuth'))
app.use('/mcp/connections', require('./mcpConnections'))
app.use('/mcp', require('./mcp'))
app.use('/budgets', require('./budgets'))
app.use('/projections', require('./projections'))
app.use('/notifications', require('./notifications'))
app.use('/push', require('./push')) // Add push routes

module.exports = app
