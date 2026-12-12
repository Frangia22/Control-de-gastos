function httpError (message, statusCode) {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

function sendServiceError (res, error, fallback) {
  if (error && error.statusCode && error.statusCode < 500) {
    res.status(error.statusCode).json({ error: error.message })
    return
  }
  res.status(500).json({ error: fallback })
}

// The database refused a repeated value on a unique index (two requests raced).
const isUniqueViolation = (error) => Boolean(error) && error.name === 'SequelizeUniqueConstraintError'

module.exports = { httpError, sendServiceError, isUniqueViolation }
