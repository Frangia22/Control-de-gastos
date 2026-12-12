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

module.exports = { httpError, sendServiceError }
