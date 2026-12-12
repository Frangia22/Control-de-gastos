const logger = require('../utils/winstonLogger')

const GENERIC_MESSAGE = 'Error interno del servidor'

// An error raised on purpose carries an HTTP status (httpError, createHttpError)
// and a message written for the person using the app, so that message may be
// sent. Anything else is unexpected, such as a database failure or a bug: its
// message can name hosts, tables or queries, so it is logged with its context
// and the caller only gets a generic answer.
function describeError (error, context) {
  const status = Number(error && error.statusCode)
  if (Number.isInteger(status) && status >= 400 && status < 600) {
    return { status, message: error.message }
  }
  logger.api.error(`${context}: ${(error && error.message) || error}`, { stack: error && error.stack })
  return { status: 500, message: GENERIC_MESSAGE }
}

module.exports = { describeError, GENERIC_MESSAGE }
