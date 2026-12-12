const { createFixedWindowLimiter } = require('../helpers/rateLimit')

describe('rate limit en memoria', () => {
  it('evicts the oldest key instead of rejecting new keys when the map is full', () => {
    const limiter = createFixedWindowLimiter({
      windowMs: 60_000,
      max: 5,
      maxKeys: 2,
      now: () => 1_000
    })

    expect(limiter.consume('a').allowed).toBe(true)
    expect(limiter.consume('b').allowed).toBe(true)
    expect(limiter.consume('c').allowed).toBe(true)
  })

  it('keeps counting a key that is still tracked after others were evicted', () => {
    const limiter = createFixedWindowLimiter({
      windowMs: 60_000,
      max: 1,
      maxKeys: 2,
      now: () => 1_000
    })

    expect(limiter.consume('a').allowed).toBe(true)
    expect(limiter.consume('b').allowed).toBe(true)
    expect(limiter.consume('b').allowed).toBe(false)
  })

  it('borra claves vencidas al pasar el intervalo, no en cada request', () => {
    let now = 0
    const limiter = createFixedWindowLimiter({
      windowMs: 1_000,
      max: 1,
      maxKeys: 1,
      sweepMs: 5_000,
      now: () => now
    })

    expect(limiter.consume('a').allowed).toBe(true)
    now = 1_500
    expect(limiter.consume('a').allowed).toBe(true)
    now = 6_000
    expect(limiter.consume('b').allowed).toBe(true)
  })
})
