const { getExchangeRates, resetExchangeRateCache, CACHE_TTL_MS } = require('../services/exchangeRate')

describe('exchangeRateService', () => {
  beforeEach(() => {
    resetExchangeRateCache()
    vi.restoreAllMocks()
  })

  it('obtiene cotización desde DolarAPI', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ venta: 1345.5 })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ venta: 1460.2 })
      }))

    const result = await getExchangeRates()
    expect(result.USD).toBe(1345.5)
    expect(result.EUR).toBe(1460.2)
    expect(result.source).toBe('dolarapi')
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('usa cache dentro del TTL sin nueva llamada', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1345.5 }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1460.2 }) }))

    await getExchangeRates()
    const cached = await getExchangeRates()
    expect(cached.fromCache).toBe(true)
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('refresca cache expirado en siguiente consulta', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1345.5 }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1460.2 }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1400 }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ venta: 1500 }) }))

    await getExchangeRates()
    vi.advanceTimersByTime(CACHE_TTL_MS + 1)
    const refreshed = await getExchangeRates()
    expect(refreshed.USD).toBe(1400)
    expect(refreshed.fromCache).toBe(false)
    expect(fetch).toHaveBeenCalledTimes(4)
    vi.useRealTimers()
  })

  it('hace fallback a Bluelytics si DolarAPI falla', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          blue: { value_sell: 1300 },
          blue_euro: { value_sell: 1450 }
        })
      }))

    const result = await getExchangeRates()
    expect(result.USD).toBe(1300)
    expect(result.EUR).toBe(1450)
    expect(result.source).toBe('bluelytics')
  })

  it('lanza error si ambas APIs fallan', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockRejectedValueOnce(new Error('down'))
      .mockRejectedValueOnce(new Error('down'))
      .mockRejectedValueOnce(new Error('down')))

    await expect(getExchangeRates()).rejects.toThrow(/cotizaciones/i)
  })
})
