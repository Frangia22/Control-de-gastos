const {
  createRedisFixedWindowLimiter,
  createIpRateLimit,
  createAccountRateLimit,
  RATE_LIMIT_SCRIPT
} = require('../helpers/rateLimit')

function buildRes () {
  const res = { statusCode: null, body: null, headers: {} }
  res.set = (name, value) => { res.headers[name] = value; return res }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (payload) => { res.body = payload; return res }
  return res
}

async function hit (middleware, req) {
  const res = buildRes()
  const next = vi.fn()
  await middleware(req, res, next)
  return { res, next }
}

describe('redis rate limit', () => {
  it('counts and sets the expiry in one atomic eval, never incr then pexpire', async () => {
    const redis = { eval: vi.fn().mockResolvedValue([1, 60000]), incr: vi.fn(), pexpire: vi.fn() }
    const limiter = createRedisFixedWindowLimiter({ redis, windowMs: 60000, max: 2, prefix: 'rl:test' })

    const decision = await limiter.consume('ip:1.1.1.1')

    expect(decision.allowed).toBe(true)
    expect(redis.eval).toHaveBeenCalledTimes(1)
    expect(redis.incr).not.toHaveBeenCalled()
    expect(redis.pexpire).not.toHaveBeenCalled()
  })

  it('blocks above the max and reports retry-after from the remaining ttl', async () => {
    const redis = { eval: vi.fn().mockResolvedValue([3, 12500]) }
    const limiter = createRedisFixedWindowLimiter({ redis, windowMs: 60000, max: 2, prefix: 'rl:test' })

    const decision = await limiter.consume('ip:1.1.1.1')

    expect(decision).toEqual({ allowed: false, retryAfterSeconds: 13 })
  })

  it('repairs a key that lost its expiry inside the script', () => {
    expect(RATE_LIMIT_SCRIPT).toMatch(/PTTL/)
    expect(RATE_LIMIT_SCRIPT).toMatch(/PEXPIRE/)
    expect(RATE_LIMIT_SCRIPT).toMatch(/INCR/)
  })

  it('falls back to the in-memory limiter when redis fails instead of letting everything through', async () => {
    const redis = { eval: vi.fn().mockRejectedValue(new Error('redis down')) }
    const limit = createIpRateLimit({ windowMs: 60000, max: 2, message: 'slow down', redis, prefix: 'rl:test' })
    const req = { ip: '9.9.9.9' }

    const first = await hit(limit, req)
    const second = await hit(limit, req)
    const third = await hit(limit, req)

    expect(first.next).toHaveBeenCalled()
    expect(second.next).toHaveBeenCalled()
    expect(third.next).not.toHaveBeenCalled()
    expect(third.res.statusCode).toBe(429)
  })
})

describe('account rate limit', () => {
  const build = () => createAccountRateLimit({
    windowMs: 60000,
    max: 2,
    message: 'slow down',
    keyFromReq: (req) => req.body.email
  })

  it('does not let another IP lock a victim out of their own account', async () => {
    const limit = build()
    const attacker = { ip: '6.6.6.6', body: { email: 'victim@example.com' } }
    await hit(limit, attacker)
    await hit(limit, attacker)
    const blocked = await hit(limit, attacker)
    expect(blocked.res.statusCode).toBe(429)

    const owner = await hit(limit, { ip: '1.2.3.4', body: { email: 'victim@example.com' } })
    expect(owner.next).toHaveBeenCalled()
  })
})
