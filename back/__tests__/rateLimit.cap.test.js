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

describe('eviction when the map is full', () => {
  it('drops a key that was hit once before one that is being hammered, so a flood of fake keys cannot reset a real counter', () => {
    const { createFixedWindowLimiter } = require('../helpers/rateLimit')
    const time = 0
    const limiter = createFixedWindowLimiter({ windowMs: 60_000, max: 3, now: () => time, maxKeys: 3 })

    // The victim account is being attacked: two attempts already counted.
    limiter.consume('victim')
    limiter.consume('victim')
    // The attacker floods fresh keys, far more than the map holds.
    for (let index = 0; index < 20; index += 1) limiter.consume(`fake-${index}`)

    // The victim's counter survived the flood: the third attempt is the last allowed.
    expect(limiter.consume('victim')).toEqual({ allowed: true })
    expect(limiter.consume('victim').allowed).toBe(false)
  })
})
