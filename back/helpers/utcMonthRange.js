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

module.exports = {
  getUtcMonthRange,
  getCurrentUtcMonthRange
}
