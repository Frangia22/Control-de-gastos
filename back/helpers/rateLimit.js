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
    },
    reset () {
      buckets.clear()
    }
  }
}

function createIpRateLimit ({ windowMs, max, message, now }) {
  const limiter = createFixedWindowLimiter({ windowMs, max, now })

  function ipRateLimit (req, res, next) {
    const key = `ip:${req.ip || 'unknown'}`
    const decision = limiter.consume(key)
    if (!decision.allowed) {
      res.set('Retry-After', String(decision.retryAfterSeconds))
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message
      })
    }
    next()
  }

  ipRateLimit.reset = () => limiter.reset()
  return ipRateLimit
}

module.exports = {
  createFixedWindowLimiter,
  createIpRateLimit
}
