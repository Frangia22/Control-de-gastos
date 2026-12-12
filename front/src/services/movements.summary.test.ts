import { afterEach, describe, expect, it, vi } from 'vitest'
import { getLastExpense, getLastIncome, getMovementsTotalAndQuantity, getSummary } from './movements'

const summary = {
  conversionStatus: 'ok',
  balance: 60,
  income: 100,
  expense: 40,
  percentageChange: 5,
  totals: {
    income: { amount: 100, quantity: 2, percentageChange: 10 },
    expense: { amount: 40, quantity: 1, percentageChange: -20 }
  },
  exchangeRates: { USD: 1000 }
}

function stubFetch (body: unknown, ok = true) {
  const fetchMock = vi.fn().mockResolvedValue({ ok, json: async () => body })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const urlOf = (fetchMock: ReturnType<typeof vi.fn>) => String(fetchMock.mock.calls[0][0])

afterEach(() => vi.unstubAllGlobals())

describe('latest movements', () => {
  it('reads the latest income and expense from the list with count=false', async () => {
    const income = stubFetch({ dataRow: [{ id: 1 }] })
    await getLastIncome()
    expect(urlOf(income)).toContain('movements/?')
    expect(urlOf(income)).toContain('type=1')
    expect(urlOf(income)).toContain('size=5')
    expect(urlOf(income)).toContain('count=false')
    expect(urlOf(income)).not.toContain('last-income')

    const expense = stubFetch({ dataRow: [{ id: 2 }] })
    await getLastExpense()
    expect(urlOf(expense)).toContain('type=2')
    expect(urlOf(expense)).toContain('count=false')
    expect(urlOf(expense)).not.toContain('last-expense')
  })

  it('does not send a user query the server ignores', async () => {
    const fetchMock = stubFetch({ dataRow: [] })
    await getLastIncome()
    expect(urlOf(fetchMock)).not.toContain('user=')
  })
})

describe('summary', () => {
  it('asks for the summary endpoint and returns it', async () => {
    const fetchMock = stubFetch(summary)
    const result = await getSummary()
    expect(urlOf(fetchMock)).toContain('movements/summary')
    expect(result).toEqual(summary)
  })

  it('fails when the server answers with an error so the screens can show a retry', async () => {
    stubFetch({ error: 'Servicio no disponible' }, false)
    await expect(getSummary()).rejects.toThrow()
  })

  it('keeps the totals-and-quantity shape for the income and expense cards without a second endpoint', async () => {
    const fetchMock = stubFetch(summary)
    const expense = await getMovementsTotalAndQuantity(2)

    expect(urlOf(fetchMock)).toContain('movements/summary')
    expect(urlOf(fetchMock)).not.toContain('total-and-quantity')
    expect(expense).toMatchObject({ conversionStatus: 'ok', quantityTotal: 1, amountTotal: 40, percentageChange: -20 })

    stubFetch(summary)
    const income = await getMovementsTotalAndQuantity()
    expect(income).toMatchObject({ quantityTotal: 2, amountTotal: 100, percentageChange: 10 })
  })
})
