/**
 * Spike T-11 (RF-4): cotización EUR blue
 * - DolarAPI: GET /v1/cotizaciones/eur expone campo `venta` (mismo patrón que USD blue).
 * - Bluelytics v2: `blue_euro.value_sell` como fallback.
 * - Si alguna API no devuelve EUR, se trata como fallo total (RF-4).
 */

const CACHE_TTL_MS = 15 * 60 * 1000

const DOLAR_API_USD = 'https://dolarapi.com/v1/dolares/blue'
const DOLAR_API_EUR = 'https://dolarapi.com/v1/cotizaciones/eur'
const BLUELYTICS_LATEST = 'https://api.bluelytics.com.ar/v2/latest'

let cache = null

const resetExchangeRateCache = () => {
  cache = null
}

const fetchJson = async (url) => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

const fetchFromDolarApi = async () => {
  const [usdData, eurData] = await Promise.all([
    fetchJson(DOLAR_API_USD),
    fetchJson(DOLAR_API_EUR)
  ])
  const USD = Number(usdData.venta)
  const EUR = Number(eurData.venta)
  if (!USD || !EUR) {
    throw new Error('Incomplete DolarAPI rates')
  }
  return { USD, EUR }
}

const fetchFromBluelytics = async () => {
  const data = await fetchJson(BLUELYTICS_LATEST)
  const USD = Number(data?.blue?.value_sell)
  const EUR = Number(data?.blue_euro?.value_sell)
  if (!USD || !EUR) {
    throw new Error('Incomplete Bluelytics rates')
  }
  return { USD, EUR }
}

const getExchangeRates = async ({ forceRefresh = false } = {}) => {
  if (!forceRefresh && cache && Date.now() < cache.expiresAt) {
    return {
      ...cache.rates,
      cachedAt: cache.cachedAt,
      expiresAt: cache.expiresAt,
      source: cache.source,
      fromCache: true
    }
  }

  let rates
  let source
  try {
    rates = await fetchFromDolarApi()
    source = 'dolarapi'
  } catch {
    try {
      rates = await fetchFromBluelytics()
      source = 'bluelytics'
    } catch {
      const error = new Error('No se pudieron obtener las cotizaciones.')
      error.code = 'EXCHANGE_RATE_UNAVAILABLE'
      throw error
    }
  }

  const cachedAt = new Date()
  const expiresAt = new Date(cachedAt.getTime() + CACHE_TTL_MS)
  cache = { rates, cachedAt, expiresAt, source }

  return {
    ...rates,
    cachedAt,
    expiresAt,
    source,
    fromCache: false
  }
}

module.exports = {
  getExchangeRates,
  resetExchangeRateCache,
  CACHE_TTL_MS
}
