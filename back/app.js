require('dotenv').config()

const express = require('express')
const helmet = require('helmet')
const logger = require('./utils/winstonLogger')
const cors = require('cors')
const { jsonParser } = require('./helpers/mcpBodyLimit')

// Models:
const models = require('./models')

// Rutes:
const v1Router = require('./v1/routes')

// const config = require('./config/config')
const validateEnv = require('./utils/validateEnv')
const { notFoundHandler, errorHandler } = require('./helpers/errorHandler')

const app = express()
validateEnv.validate()

// helmet
app.use(helmet())

// Cors configuration
const whitelist = process.env.CORS.split(' ')

const corsOptions = {
  origin (origin, callback) {
    if (whitelist.indexOf(origin) !== -1 || !origin) {
      callback(null, true)
    } else {
      logger.api.error('Not allowed by CORS', { origin })
      callback(Object.assign(new Error('Not allowed by CORS'), { statusCode: 403 }))
    }
  }
}
app.use(cors(corsOptions))

if (process.env.ENVIRONMENT === 'production') {
  app.set('trust proxy', 1) // trust first proxy
}
app.use(jsonParser)
app.use(express.urlencoded(
  {
    extended: false,
    limit: '10kb',
    parameterLimit: 10
  }
))

models.sequelize.authenticate()
  .then(() => {
    logger.api.debug('Conexión con la Base de Datos: EXITOSA')
  })
  .catch((err) => {
    logger.api.error('Conexión con la Base de Datos: FALLIDA')
    logger.api.error(err)
  })

app.get('/health', async (req, res) => {
  try {
    await models.sequelize.authenticate()
    res.status(200).json({ status: 'ok' })
  } catch (error) {
    logger.api.error('Health check failed')
    res.status(503).json({ status: 'error' })
  }
})

app.use('/v1', v1Router)
app.use('/.well-known', require('./v1/routes/oauthMetadata'))
app.use(notFoundHandler)
app.use(errorHandler)
module.exports = app
