import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePendingExpenses } from './usePendingExpenses'

const payload = {
  dataRow: [
    { id: 2, date: '2026-09-01', detail: 'Alquiler', amount: 80000, currencyCode: 'ARS', status: false }
  ],
  summary: {
    count: 2,
    totalArs: 125000,
    oldestDate: '2026-09-01',
    overdueCount: 1,
    conversionStatus: 'ok'
  }
}

describe('usePendingExpenses', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => (key === 'token' ? 'jwt' : '7'),
      setItem: vi.fn(),
      removeItem: vi.fn()
    })
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('expone loading, error, data y retry, y pide egresos pending', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => payload
    }))

    const { result } = renderHook(() => usePendingExpenses())

    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBeNull()
    expect(result.current.data?.summary.count).toBe(2)
    expect(result.current.data?.items[0]).toMatchObject({
      id: 2,
      detail: 'Alquiler',
      status: false
    })
    expect(String(result.current.data?.items[0].status)).not.toBe(result.current.data?.items[0].status)
    const url = String(vi.mocked(fetch).mock.calls[0][0])
    expect(url).toContain('status=pending')
    expect(url).toContain('type=2')
    expect(typeof result.current.retry).toBe('function')
  })

  it('un fallo de red no se confunde con sin pendientes', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')))

    const { result } = renderHook(() => usePendingExpenses())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBeTruthy()
    expect(result.current.data).toBeNull()
  })

  it('retry vuelve a consultar después de un fallo', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => payload
      })
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => usePendingExpenses())
    await waitFor(() => expect(result.current.error).toBeTruthy())

    act(() => {
      result.current.retry()
    })

    await waitFor(() => expect(result.current.data?.summary.count).toBe(2))
    expect(result.current.error).toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
