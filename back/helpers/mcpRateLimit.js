const { createHash } = require('crypto')
const { createFixedWindowLimiter } = require('./rateLimit')

function bearerKey (authorization = '') {
  if (!authorization.startsWith('Bearer ')) return null
  const token = authorization.slice('Bearer '.length).trim()
  if (!token) return null
  return createHash('sha256').update(token).digest('hex')
}

function createMcpRateLimit (limiter) {
  return function mcpRateLimit (req, res, next) {
    const key = bearerKey(req.headers.authorization) || `ip:${req.ip || 'unknown'}`
    const decision = limiter.consume(key)
    if (!decision.allowed) {
      res.set('Retry-After', String(decision.retryAfterSeconds))
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Demasiadas solicitudes. Esperá un momento y volvé a intentar.'
      })
    }
    next()
  }
}

const mcpRateLimit = createMcpRateLimit(createFixedWindowLimiter({
  windowMs: 60 * 1000,
  max: 60
}))

module.exports = {
  createFixedWindowLimiter,
  createMcpRateLimit,
  mcpRateLimit
}
