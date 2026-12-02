const { createFixedWindowLimiter, createMcpRateLimit } = require('../helpers/mcpRateLimit')

describe('mcpRateLimit', () => {
  it('corta el mismo Bearer al superar 60 solicitudes en la ventana', () => {
    let now = 1_000
    const limiter = createFixedWindowLimiter({ windowMs: 60_000, max: 60, now: () => now })
    const middleware = createMcpRateLimit(limiter)
    const req = { headers: { authorization: 'Bearer ft_pat_same' }, ip: '10.0.0.1' }

    for (let i = 0; i < 60; i += 1) {
      const next = vi.fn()
      const res = { set: vi.fn(), status: vi.fn() }
      middleware(req, res, next)
      expect(next).toHaveBeenCalled()
    }

    const json = vi.fn()
    const res = { set: vi.fn(), status: vi.fn().mockReturnValue({ json }) }
    const next = vi.fn()
    middleware(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.set).toHaveBeenCalledWith('Retry-After', expect.any(String))
    expect(res.status).toHaveBeenCalledWith(429)
    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      error: 'RATE_LIMITED'
    }))
    expect(json.mock.calls[0][0].message).toMatch(/español|Esperá|solicitudes/i)
  })

  it('no mezcla dos Bearer distintos', () => {
    const limiter = createFixedWindowLimiter({ windowMs: 60_000, max: 1, now: () => 5_000 })
    const middleware = createMcpRateLimit(limiter)
    const first = { headers: { authorization: 'Bearer ft_pat_one' }, ip: '10.0.0.1' }
    const second = { headers: { authorization: 'Bearer ft_pat_two' }, ip: '10.0.0.1' }

    const block = (req) => {
      const next = vi.fn()
      const res = { set: vi.fn(), status: vi.fn().mockReturnValue({ json: vi.fn() }) }
      middleware(req, res, next)
      return next
    }

    expect(block(first)).toHaveBeenCalled()
    expect(block(second)).toHaveBeenCalled()
    expect(block(first)).not.toHaveBeenCalled()
  })
})
