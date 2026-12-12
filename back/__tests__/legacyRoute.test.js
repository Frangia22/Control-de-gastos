const logger = require('../utils/winstonLogger')
const { legacyRoute } = require('../helpers/legacyRoute')

const buildRes = () => {
  const headers = {}
  return { headers, set: (name, value) => { headers[name] = value } }
}

describe('legacyRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  const call = (req = {}) => {
    vi.spyOn(logger.api, 'info').mockImplementation(() => {})
    const res = buildRes()
    const next = vi.fn()
    legacyRoute('/v1/movements/summary')({ method: 'GET', originalUrl: '/v1/movements/balance', headers: {}, ...req }, res, next)
    return { res, next }
  }

  it('marks the answer as deprecated and points to the replacement, then carries on', () => {
    const { res, next } = call()

    expect(res.headers).toEqual({
      Deprecation: 'true',
      'X-Legacy-Route': '/v1/movements/summary',
      Link: '</v1/movements/summary>; rel="successor-version"'
    })
    expect(next).toHaveBeenCalledOnce()
  })

  it('records every use, so the routes can be removed once nobody calls them', () => {
    call({ originalUrl: '/v1/movements/last-income', headers: { 'user-agent': 'OldApp/1.2' } })

    expect(logger.api.info).toHaveBeenCalledWith(
      'Legacy route used: GET /v1/movements/last-income (use /v1/movements/summary) client=OldApp/1.2'
    )
  })

  it('leaves the query string out of the log', () => {
    call({ originalUrl: '/v1/movements/balance?month=2&year=2026' })

    expect(logger.api.info).toHaveBeenCalledWith(expect.not.stringContaining('month=2'))
  })

  it('still works when the request carries no user agent', () => {
    const { next } = call()

    expect(next).toHaveBeenCalledOnce()
    expect(logger.api.info).toHaveBeenCalledWith(expect.stringContaining('client=unknown'))
  })

  it('keeps a long user agent from filling the log', () => {
    call({ headers: { 'user-agent': 'x'.repeat(500) } })

    const [message] = logger.api.info.mock.calls[0]
    expect(message.length).toBeLessThan(220)
  })
})
