const { createHash } = require('crypto')

function createFixedWindowLimiter ({ windowMs, max, now = () => Date.now() }) {
  const buckets = new Map()

  return {
    consume (key) {
      const time = now()
      if (buckets.size > 1000) {
        for (const [storedKey, bucket] of buckets) {
          if (time - bucket.start >= windowMs) buckets.delete(storedKey)
        }
      }

      const current = buckets.get(key)
      if (!current || time - current.start >= windowMs) {
        buckets.set(key, { start: time, count: 1 })
        return { allowed: true }
      }

      if (current.count >= max) {
        const retryAfterSeconds = Math.max(1, Math.ceil((current.start + windowMs - time) / 1000))
        return { allowed: false, retryAfterSeconds }
      }

      current.count += 1
      return { allowed: true }
    }
  }
}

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
