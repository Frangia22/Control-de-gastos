import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'

const getIncomes = vi.fn()
const getTotals = vi.fn()
const getPayments = vi.fn()
vi.mock('../services/movements', () => ({
  getIncomes: (...args: unknown[]) => getIncomes(...args),
  getBalance: vi.fn(),
  getHistoryMovements: vi.fn(),
  getLastExpense: vi.fn(),
  getLastIncome: vi.fn(),
  getMovementsTotalAndQuantity: (...args: unknown[]) => getTotals(...args),
  getMonthlyStats: vi.fn()
}))
vi.mock('../services/wayToPay', () => ({ getAllPayments: () => getPayments() }))

import { useMovements, useMovementsTotalAndQuantity } from './useMovements'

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

describe('useMovementsTotalAndQuantity', () => {
  beforeEach(() => {
    getTotals.mockReset()
    getPayments.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('si falla el total deja de cargar y lo marca como error en vez de quedarse en el skeleton', async () => {
    getTotals.mockRejectedValueOnce(new Error('network down'))
    getPayments.mockResolvedValue([{ id: 1, name: 'Efectivo' }])
    const { result } = renderHook(() => useMovementsTotalAndQuantity('expense'))

    await waitFor(() => expect(result.current.loadingCard).toBe(false))
    expect(result.current.totalsError).toBe(true)
  })

  it('si falla la lista de pagos no rompe: queda vacía y el total sigue cargando bien', async () => {
    getTotals.mockResolvedValue({ quantityTotal: 2, amountTotal: 100 })
    getPayments.mockRejectedValueOnce(new Error('network down'))
    const { result } = renderHook(() => useMovementsTotalAndQuantity('expense'))

    await waitFor(() => expect(result.current.loadingCard).toBe(false))
    expect(result.current.payments).toEqual([])
    expect(result.current.amountTotal).toBe(100)
    expect(result.current.totalsError).toBe(false)
  })

  it('un refresco exitoso limpia el error del total', async () => {
    getTotals.mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce({ quantityTotal: 3, amountTotal: 50 })
    getPayments.mockResolvedValue([])
    const { result } = renderHook(() => useMovementsTotalAndQuantity('expense'))
    await waitFor(() => expect(result.current.totalsError).toBe(true))

    act(() => result.current.refreshQuantityAndAmountTotal('expense'))

    await waitFor(() => expect(result.current.amountTotal).toBe(50))
    expect(result.current.totalsError).toBe(false)
    expect(result.current.loadingCard).toBe(false)
  })

  it('una respuesta exitosa sigue funcionando igual, incluida la cotización no disponible', async () => {
    getTotals.mockResolvedValue({ quantityTotal: 4, amountTotal: 10, conversionStatus: 'unavailable' })
    getPayments.mockResolvedValue([{ id: 1, name: 'Efectivo' }])
    const { result } = renderHook(() => useMovementsTotalAndQuantity('expense'))

    await waitFor(() => expect(result.current.quantityTotal).toBe(4))
    expect(result.current.amountTotal).toBeNull()
    expect(result.current.payments).toEqual([{ id: 1, name: 'Efectivo' }])
    expect(result.current.totalsError).toBe(false)
  })
})
