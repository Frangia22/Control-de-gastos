const { getExchangeRates, resetExchangeRateCache, REQUEST_TIMEOUT_MS } = require('../services/exchangeRate')

const ok = (venta) => ({ ok: true, json: async () => ({ venta }) })
const hangsUntilAborted = (_url, options) => new Promise((_resolve, reject) => {
  options.signal.addEventListener('abort', () => reject(new Error('aborted')))
})

describe('exchange rate resilience', () => {
  beforeEach(() => {
    resetExchangeRateCache()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('gives every upstream request a timeout signal', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(ok(1345)).mockResolvedValueOnce(ok(1460)))

    await getExchangeRates()

    for (const [, options] of fetch.mock.calls) {
      expect(options.signal).toBeInstanceOf(AbortSignal)
    }
  })

  it('does not wait forever for a hung upstream: it times out and falls back', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn((url, options) => {
      if (String(url).includes('bluelytics')) {
        return Promise.resolve({ ok: true, json: async () => ({ blue: { value_sell: 1300 }, blue_euro: { value_sell: 1400 } }) })
      }
      return hangsUntilAborted(url, options)
    }))

    const pending = getExchangeRates()
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS + 10)
    const rates = await pending

    expect(rates).toMatchObject({ USD: 1300, EUR: 1400, source: 'bluelytics' })
  })

  it('fails with the unavailable error when every upstream hangs', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn(hangsUntilAborted))

    const pending = getExchangeRates()
    const assertion = expect(pending).rejects.toMatchObject({ code: 'EXCHANGE_RATE_UNAVAILABLE' })
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS * 2 + 10)

    await assertion
  })

  it('asks the upstream once when several requests arrive together', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(ok(1345)).mockResolvedValueOnce(ok(1460)))

    const results = await Promise.all([getExchangeRates(), getExchangeRates(), getExchangeRates()])

    expect(fetch).toHaveBeenCalledTimes(2)
    expect(results.map((rates) => rates.USD)).toEqual([1345, 1345, 1345])
  })

  it('does not keep a failure: the next request tries again', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockRejectedValueOnce(new Error('down'))
      .mockRejectedValueOnce(new Error('down'))
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce(ok(1345))
      .mockResolvedValueOnce(ok(1460)))

    await expect(getExchangeRates()).rejects.toMatchObject({ code: 'EXCHANGE_RATE_UNAVAILABLE' })
    const rates = await getExchangeRates()

    expect(rates.USD).toBe(1345)
  })
})
