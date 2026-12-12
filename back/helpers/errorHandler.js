const logger = require('../utils/winstonLogger')

function notFoundHandler (req, res) {
  res.status(404).json({ error: 'No encontrado' })
}

function errorHandler (err, req, res, next) {
  if (res.headersSent) return next(err)
  const status = Number(err.statusCode || err.status) || 500
  if (status >= 500) {
    logger.api.error('Error no controlado')
    return res.status(500).json({ error: 'Error interno del servidor' })
  }
  return res.status(status).json({ error: err.message || 'Solicitud inválida' })
}

module.exports = { notFoundHandler, errorHandler }
