const logger = require('../utils/winstonLogger')

function notFoundHandler (req, res) {
  res.status(404).json({ error: 'No encontrado' })
}

// Errors from the body parser carry a technical English message; answer them in
// the same language and shape as the rest of the API.
const BODY_ERRORS = {
  'entity.parse.failed': [400, 'El cuerpo de la solicitud no es un JSON válido'],
  'entity.too.large': [413, 'La solicitud es demasiado grande']
}

function errorHandler (err, req, res, next) {
  if (res.headersSent) return next(err)

  const bodyError = BODY_ERRORS[err && err.type]
  if (bodyError) return res.status(bodyError[0]).json({ error: bodyError[1] })

  const raw = Number(err.statusCode || err.status)
  const status = Number.isInteger(raw) && raw >= 400 && raw < 600 ? raw : 500
  if (status >= 500) {
    // Without the cause an unexpected failure cannot be traced. The query string is
    // left out because it may carry tokens.
    const path = String(req.originalUrl || req.url || '').split('?')[0]
    logger.api.error(`Error no controlado: ${req.method} ${path}: ${err.message || err}`, { stack: err.stack })
    return res.status(500).json({ error: 'Error interno del servidor' })
  }
  return res.status(status).json({ error: err.message || 'Solicitud inválida' })
}

module.exports = { notFoundHandler, errorHandler }
