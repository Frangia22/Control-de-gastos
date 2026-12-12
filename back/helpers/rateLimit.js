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

  function evictLeastHit () {
    let leastKey
    let leastCount = Infinity
    for (const [storedKey, bucket] of buckets) {
      if (bucket.count < leastCount) {
        leastKey = storedKey
        leastCount = bucket.count
        if (leastCount === 1) break
      }
    }
    buckets.delete(leastKey)
  }

  return {
    consume (key) {
      const time = now()
      sweep(time)
      const current = buckets.get(key)
      if (!current || time - current.start >= windowMs) {
        if (!buckets.has(key) && buckets.size >= maxKeys) {
          // Never reject unknown keys because the map is full: a flood of fake
          // keys would lock every real user out. Make room instead, dropping the
          // key hit the fewest times (the oldest of those): a flood of one-hit fake
          // keys then evicts itself and cannot reset the counter of a key under attack.
          evictLeastHit()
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

// One round trip and one atomic step: count the hit and make sure the key
// always has an expiry (also repairs a key that lost it), so a crash between
// two commands can never leave a permanent block.
const RATE_LIMIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
local ttl = redis.call('PTTL', KEYS[1])
if count == 1 or ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return { count, ttl }
`

function createRedisFixedWindowLimiter ({ redis, windowMs, max, prefix }) {
  return {
    async consume (key) {
      const result = await redis.eval(RATE_LIMIT_SCRIPT, 1, `${prefix}:${key}`, windowMs)
      const count = Number(result[0])
      const ttl = Number(result[1])
      if (count > max) {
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

const WARN_EVERY_MS = 60 * 1000
let lastFallbackWarning = 0

function warnFallback () {
  const time = Date.now()
  if (time - lastFallbackWarning < WARN_EVERY_MS) return
  lastFallbackWarning = time
  try {
    require('../utils/winstonLogger').api.warn('Rate limit: Redis no responde, se usa el limitador en memoria')
  } catch (error) {
    // Logging must never break a request.
  }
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
  const local = createFixedWindowLimiter({ windowMs, max, now })
  if (!redis) return local
  const remote = createRedisFixedWindowLimiter({ redis, windowMs, max, prefix })
  return {
    async consume (key) {
      try {
        return await remote.consume(key)
      } catch (error) {
        warnFallback()
        return local.consume(key)
      }
    },
    reset () {
      local.reset()
    }
  }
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
    // Keyed by account AND ip: a per-account key alone lets anyone lock a
    // victim out of their own login by failing 10 times on purpose.
    const key = `acct:${String(raw).trim().toLowerCase().slice(0, 320)}|${req.ip || 'unknown'}`
    return consumeAndApply(limiter, key, res, next, message)
  }

  accountRateLimit.reset = () => limiter.reset && limiter.reset()
  return accountRateLimit
}

module.exports = {
  RATE_LIMIT_SCRIPT,
  createFixedWindowLimiter,
  createRedisFixedWindowLimiter,
  createIpRateLimit,
  createAccountRateLimit
}
