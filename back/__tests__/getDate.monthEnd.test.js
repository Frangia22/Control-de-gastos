const { getDate } = require('../utils/getMonth')

describe('getDate', () => {
  it('incluye un movimiento del día 31', () => {
    const { startOfDayMonth, endOfDayMonth } = getDate(1, 2026)
    const movement = new Date(2026, 0, 31, 15, 0, 0, 0)

    expect(movement >= startOfDayMonth && movement <= endOfDayMonth).toBe(true)
    expect(endOfDayMonth.getDate()).toBe(31)
  })
})
