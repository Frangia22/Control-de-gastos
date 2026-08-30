const { getUtcMonthRange, getCurrentUtcMonthRange } = require('../helpers/utcMonthRange')

describe('utcMonthRange', () => {
  it('calcula límites del mes calendario UTC para fecha fija', () => {
    const range = getUtcMonthRange(new Date('2026-08-15T12:00:00.000Z'))
    expect(range.year).toBe(2026)
    expect(range.month).toBe(8)
    expect(range.startIso).toBe('2026-08-01T00:00:00.000Z')
    expect(range.endIso).toBe('2026-08-31T23:59:59.999Z')
  })

  it('getCurrentUtcMonthRange devuelve start y end ISO', () => {
    const range = getCurrentUtcMonthRange()
    expect(range.start).toBeInstanceOf(Date)
    expect(range.end).toBeInstanceOf(Date)
    expect(range.startIso).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(range.endIso).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})
