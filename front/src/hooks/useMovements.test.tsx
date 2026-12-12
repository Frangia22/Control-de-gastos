import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'

const getIncomes = vi.fn()
const getTotals = vi.fn()
const getPayments = vi.fn()
const getSummary = vi.fn()
vi.mock('../services/movements', () => ({
  getIncomes: (...args: unknown[]) => getIncomes(...args),
  getSummary: (...args: unknown[]) => getSummary(...args),
  getHistoryMovements: vi.fn(() => Promise.resolve([])),
  getLastExpense: vi.fn(() => Promise.resolve({ dataRow: [] })),
  getLastIncome: vi.fn(() => Promise.resolve({ dataRow: [] })),
  getMovementsTotalAndQuantity: (...args: unknown[]) => getTotals(...args),
  getMonthlyStats: vi.fn()
}))
vi.mock('../services/wayToPay', () => ({ getAllPayments: () => getPayments() }))

import { useLastMovements, useMovements, useMovementsTotalAndQuantity } from './useMovements'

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

describe('useLastMovements', () => {
  beforeEach(() => {
    getSummary.mockReset()
    getTotals.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('loads income, expense and balance with a single summary request', async () => {
    getSummary.mockResolvedValue({
      conversionStatus: 'ok',
      balance: 60,
      percentageChange: 5,
      totals: {
        income: { amount: 100, quantity: 2, percentageChange: 10 },
        expense: { amount: 40, quantity: 1, percentageChange: -20 }
      }
    })
    const { result } = renderHook(() => useLastMovements())

    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(getSummary).toHaveBeenCalledTimes(1)
    expect(getTotals).not.toHaveBeenCalled()
    expect(result.current).toMatchObject({
      incomeTotal: 100,
      incomePercentage: 10,
      expenseTotal: 40,
      expensePercentage: -20,
      balance: 60,
      balancePercentage: 5
    })
  })

  it('shows the conversion warning and empty totals when the rates are unavailable', async () => {
    getSummary.mockResolvedValue({
      conversionStatus: 'unavailable',
      conversionMessage: 'No se pudieron calcular los totales convertidos.',
      balance: null,
      totals: {
        income: { amount: null, quantity: 2, percentageChange: null },
        expense: { amount: null, quantity: 1, percentageChange: null }
      }
    })
    const { result } = renderHook(() => useLastMovements())

    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.incomeTotal).toBeNull()
    expect(result.current.expenseTotal).toBeNull()
    expect(result.current.balance).toBeNull()
    expect(result.current.conversionWarning).toBe('No se pudieron calcular los totales convertidos.')
  })

  it('leaves the totals empty and still becomes ready when the summary fails', async () => {
    getSummary.mockRejectedValue(new Error('network down'))
    const { result } = renderHook(() => useLastMovements())

    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.incomeTotal).toBeNull()
    expect(result.current.balance).toBeNull()
  })
})
