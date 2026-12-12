const MAX_KEYS = 1000
const SWEEP_MS = 5000

function createFixedWindowLimiter ({
  windowMs,
  max,
  now = () => Date.now(),
  maxKeys = MAX_KEYS,
  sweepMs = SWEEP_MS
}) {
  const buckets = new Map()
  let lastSweep = 0

  function sweep (time) {
    if (time - lastSweep < sweepMs) return
    lastSweep = time
    for (const [storedKey, bucket] of buckets) {
      if (time - bucket.start >= windowMs) buckets.delete(storedKey)
    }
  }

  return {
    consume (key) {
      const time = now()
      sweep(time)
      const current = buckets.get(key)
      if (!current || time - current.start >= windowMs) {
        if (!buckets.has(key) && buckets.size >= maxKeys) {
          return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(windowMs / 1000)) }
        }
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
      lastSweep = 0
    }
  }
}

function createRedisFixedWindowLimiter ({ redis, windowMs, max, prefix }) {
  return {
    async consume (key) {
      const redisKey = `${prefix}:${key}`
      const count = await redis.incr(redisKey)
      if (count === 1) await redis.pexpire(redisKey, windowMs)
      if (count > max) {
        const ttl = await redis.pttl(redisKey)
        const wait = ttl > 0 ? ttl : windowMs
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(wait / 1000)) }
      }
      return { allowed: true }
    }
  }
}

function applyDecision (decision, res, next, message) {
  if (!decision.allowed) {
    res.set('Retry-After', String(decision.retryAfterSeconds))
    return res.status(429).json({
      error: 'RATE_LIMITED',
      message
    })
  }
  return next()
}

function consumeAndApply (limiter, key, res, next, message) {
  let outcome
  try {
    outcome = limiter.consume(key)
  } catch (error) {
    return next()
  }
  if (outcome && typeof outcome.then === 'function') {
    return outcome.then((decision) => applyDecision(decision, res, next, message)).catch(() => next())
  }
  return applyDecision(outcome, res, next, message)
}

function createLimiter ({ windowMs, max, now, redis, prefix }) {
  if (redis) return createRedisFixedWindowLimiter({ redis, windowMs, max, prefix })
  return createFixedWindowLimiter({ windowMs, max, now })
}

function createIpRateLimit ({ windowMs, max, message, now, redis, prefix = 'rl:ip' }) {
  const limiter = createLimiter({ windowMs, max, now, redis, prefix })

  function ipRateLimit (req, res, next) {
    return consumeAndApply(limiter, `ip:${req.ip || 'unknown'}`, res, next, message)
  }

  ipRateLimit.reset = () => limiter.reset && limiter.reset()
  return ipRateLimit
}

function createAccountRateLimit ({ windowMs, max, message, now, redis, prefix = 'rl:account', keyFromReq }) {
  const limiter = createLimiter({ windowMs, max, now, redis, prefix })

  function accountRateLimit (req, res, next) {
    const raw = keyFromReq(req)
    if (raw == null || String(raw).trim() === '') return next()
    const key = `acct:${String(raw).trim().toLowerCase().slice(0, 320)}`
    return consumeAndApply(limiter, key, res, next, message)
  }

  accountRateLimit.reset = () => limiter.reset && limiter.reset()
  return accountRateLimit
}

module.exports = {
  createFixedWindowLimiter,
  createRedisFixedWindowLimiter,
  createIpRateLimit,
  createAccountRateLimit
}
