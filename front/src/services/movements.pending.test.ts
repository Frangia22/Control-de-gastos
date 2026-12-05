import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPendingExpenses } from './movements'

function stubFetch (body: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => body }))
}

afterEach(() => vi.unstubAllGlobals())

describe('getPendingExpenses', () => {
  it('pide egresos pendientes y no confunde el texto del estado con pagado', async () => {
    stubFetch({
      dataRow: [
        { id: 1, date: '2026-10-12', detail: 'Alquiler', amount: 80, currencyCode: 'ARS', status: 'Pendiente' },
        { id: 2, date: '2026-11-03', detail: 'Expensas', amount: 45, currencyCode: 'ARS', status: 'No pagado' }
      ],
      summary: { count: 2, totalArs: 125, oldestDate: '2026-10-12', overdueCount: 2, conversionStatus: 'ok' }
    })

    const result = await getPendingExpenses({ size: 3 })

    const url = String((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0])
    expect(url).toContain('type=2')
    expect(url).toContain('status=pending')
    expect(result.items.map((item: { status: boolean }) => item.status)).toEqual([false, false])
  })
})
