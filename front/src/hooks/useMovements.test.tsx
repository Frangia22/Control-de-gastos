import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'

const getIncomes = vi.fn()
vi.mock('../services/movements', () => ({
  getIncomes: (...args: unknown[]) => getIncomes(...args),
  getBalance: vi.fn(),
  getHistoryMovements: vi.fn(),
  getLastExpense: vi.fn(),
  getLastIncome: vi.fn(),
  getMovementsTotalAndQuantity: vi.fn(),
  getMonthlyStats: vi.fn()
}))
vi.mock('../services/wayToPay', () => ({ getAllPayments: vi.fn() }))

import { useMovements } from './useMovements'

const page = { dataRow: [{ id: 1 }], totalItems: 1, totalPages: 1, currentPage: 0 }

describe('useMovements', () => {
  beforeEach(() => {
    getIncomes.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('si la API falla deja de cargar y expone el error en vez de quedarse en el skeleton', async () => {
    getIncomes.mockRejectedValueOnce(new Error('network down'))
    const { result } = renderHook(() => useMovements())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('No se pudieron cargar los movimientos. Revisá tu conexión e intentá de nuevo.')
  })

  it('un reintento exitoso limpia el error y carga los datos', async () => {
    getIncomes.mockRejectedValueOnce(new Error('network down')).mockResolvedValueOnce(page)
    const { result } = renderHook(() => useMovements())
    await waitFor(() => expect(result.current.error).not.toBe(''))

    act(() => result.current.refreshData(5, '', 0))

    await waitFor(() => expect(result.current.dataRow).toEqual([{ id: 1 }]))
    expect(result.current.error).toBe('')
    expect(result.current.loading).toBe(false)
  })

  it('una respuesta exitosa sigue funcionando igual', async () => {
    getIncomes.mockResolvedValue(page)
    const { result } = renderHook(() => useMovements())

    await waitFor(() => expect(result.current.dataRow).toEqual([{ id: 1 }]))
    expect(result.current.error).toBe('')
  })
})
