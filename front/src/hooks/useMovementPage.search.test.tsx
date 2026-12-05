import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import { act, cleanup, renderHook } from '@testing-library/react'
import { AuthContext } from '../context/useAuth'

const refreshData = vi.fn()

vi.mock('./useMovements', () => ({
  // like the real hook, hand out a NEW function on every render
  useMovements: () => ({ dataRow: [], totalPages: 0, currentPage: 2, loading: false, refreshData: (...args: unknown[]) => refreshData(...args) }),
  useMovementsTotalAndQuantity: () => ({
    refreshQuantityAndAmountTotal: vi.fn(),
    quantityTotal: 0,
    amountTotal: 0,
    payments: [],
    loadingCard: false
  })
}))
vi.mock('./useCategories', () => ({ useCategories: () => ({ categories: [] }) }))
vi.mock('./useCurrencySelector', () => ({
  useCurrencySelector: () => ({
    currencies: [],
    currencyCode: 'ARS',
    setCurrencyCode: vi.fn(),
    resetCurrency: vi.fn(),
    showCurrencyConfirm: false,
    confirmCurrencyChange: vi.fn(),
    cancelCurrencyChange: vi.fn()
  })
}))
vi.mock('./useApi', () => ({ useApi: () => ({ getDataById: vi.fn(), createData: vi.fn(), updateData: vi.fn(), deleteData: vi.fn() }) }))

import { useMovementPage } from './useMovementPage'

const authValue = {
  user: { username: 'test', rol: 'User', permissions: ['createMovement', 'updateMovement'] },
  token: 'jwt',
  login: vi.fn(),
  logout: vi.fn(),
  verifyExpirationToken: async () => {}
}
const wrapper = ({ children }: { children: ReactNode }) => createElement(AuthContext.Provider, { value: authValue }, children)
const render = () => renderHook(() => useMovementPage('income'), { wrapper })

const typed = (value: string) => ({ target: { value } }) as React.ChangeEvent<HTMLInputElement>

describe('useMovementPage search', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    refreshData.mockClear()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('debouncea de verdad: varias teclas seguidas disparan una sola búsqueda con el último valor', () => {
    const { result } = render()

    for (const value of ['s', 'su', 'sue', 'suel']) {
      act(() => result.current.handleSearch(typed(value)))
      act(() => { vi.advanceTimersByTime(100) })
    }
    act(() => { vi.advanceTimersByTime(600) })

    expect(refreshData).toHaveBeenCalledTimes(1)
    expect(refreshData).toHaveBeenCalledWith(5, 'suel')
  })

  it('limpiar la búsqueda cancela la pendiente y recarga sin filtro', () => {
    const { result } = render()

    act(() => result.current.handleSearch(typed('zzz')))
    act(() => result.current.handleClearSearch())
    act(() => { vi.advanceTimersByTime(1000) })

    expect(result.current.search).toBe('')
    expect(refreshData).toHaveBeenCalledTimes(1)
    expect(refreshData).toHaveBeenCalledWith(5, '')
  })

  it('reintentar vuelve a pedir la página actual con la búsqueda vigente', () => {
    const { result } = render()
    act(() => result.current.setListError('boom'))

    act(() => result.current.handleRetry())

    expect(result.current.listError).toBe('')
    expect(refreshData).toHaveBeenCalledWith(5, '', 2)
  })
})
