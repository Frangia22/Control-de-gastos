function getUtcMonthRange (referenceDate = new Date()) {
  const year = referenceDate.getUTCFullYear()
  const month = referenceDate.getUTCMonth()
  const start = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0))
  const end = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999))
  return {
    year,
    month: month + 1,
    start,
    end,
    startIso: start.toISOString(),
    endIso: end.toISOString()
  }
}

function getCurrentUtcMonthRange () {
  return getUtcMonthRange(new Date())
}

function getUtcCalendarMonthRange (year, month) {
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0))
  const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999))
  return {
    year,
    month,
    start,
    end,
    startIso: start.toISOString(),
    endIso: end.toISOString()
  }
}

function resolveUtcPeriod (params = {}, now = new Date()) {
  const current = getUtcMonthRange(now)
  const hasMonth = params.month !== undefined && params.month !== null && params.month !== ''
  const hasYear = params.year !== undefined && params.year !== null && params.year !== ''
  if (!hasMonth && !hasYear) {
    return { ok: true, period: current }
  }

  const month = hasMonth ? Number(params.month) : current.month
  const year = hasYear ? Number(params.year) : current.year
  const yearIsValid = Number.isInteger(year) && year >= 1000 && year <= 9999
  const monthIsValid = Number.isInteger(month) && month >= 1 && month <= 12
  if (!yearIsValid || !monthIsValid) {
    return {
      ok: false,
      error: 'INVALID_PERIOD',
      message: 'Indicá un mes entre 1 y 12 y un año válido.'
    }
  }
  if (year > current.year || (year === current.year && month > current.month)) {
    return {
      ok: false,
      error: 'INVALID_PERIOD',
      message: 'Ese mes todavía no está disponible.'
    }
  }

  return { ok: true, period: getUtcCalendarMonthRange(year, month) }
}

module.exports = {
  getUtcMonthRange,
  getCurrentUtcMonthRange,
  getUtcCalendarMonthRange,
  resolveUtcPeriod
}
