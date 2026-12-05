import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import { act, cleanup, renderHook } from '@testing-library/react'
import { AuthContext } from '../context/useAuth'

const refreshData = vi.fn()
const createData = vi.fn()
const deleteData = vi.fn()
const state = { dataRow: [] as Array<{ id: number }>, loading: false, error: '' }

vi.mock('./useMovements', () => ({
  useMovements: () => ({ dataRow: state.dataRow, totalPages: 1, currentPage: 0, loading: state.loading, error: state.error, refreshData }),
  useMovementsTotalAndQuantity: () => ({
    refreshQuantityAndAmountTotal: vi.fn(),
    quantityTotal: 0,
    amountTotal: 0,
    payments: [{ id: 1, name: 'Efectivo' }, { id: 2, name: 'Pago QR' }],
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
vi.mock('./useApi', () => ({ useApi: () => ({ getDataById: vi.fn(), createData, updateData: vi.fn(), deleteData }) }))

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
const change = (value: string) => ({ target: { value } }) as React.ChangeEvent<HTMLInputElement>
const submitEvent = { preventDefault: vi.fn() } as unknown as React.FormEvent

function fillValidForm (result: ReturnType<typeof render>['result']) {
  act(() => result.current.handleAmountChange(change('1000')))
  act(() => result.current.handleDetailChange(change('Sueldo')))
}

describe('useMovementPage payment default, highlight and dialog errors', () => {
  beforeEach(() => {
    window.localStorage.clear()
    state.dataRow = [{ id: 1 }]
    state.loading = false
    state.error = ''
    refreshData.mockClear()
    createData.mockReset()
    deleteData.mockReset()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('usa por defecto la última forma de pago elegida para ese tipo de movimiento', () => {
    window.localStorage.setItem('ft.lastWayToPay.income', '2')
    const { result } = render()
    expect(result.current.waytopay).toBe(2)
  })

  it('si la guardada ya no existe, cae a la primera', () => {
    window.localStorage.setItem('ft.lastWayToPay.income', '99')
    const { result } = render()
    expect(result.current.waytopay).toBe(1)
  })

  it('al crear con éxito recuerda la forma de pago y resalta solo la fila nueva', async () => {
    vi.useFakeTimers()
    createData.mockResolvedValue({ message: 'Movement created' })
    const { result, rerender } = render()
    fillValidForm(result)
    act(() => result.current.handleWayToPayChange({ target: { value: '2' } } as React.ChangeEvent<HTMLSelectElement>))

    await act(async () => { result.current.handleSubmit(submitEvent) })

    expect(window.localStorage.getItem('ft.lastWayToPay.income')).toBe('2')
    expect(result.current.highlightedIds).toEqual([])

    state.dataRow = [{ id: 9 }, { id: 1 }]
    rerender()
    expect(result.current.highlightedIds).toEqual([9])

    act(() => { vi.advanceTimersByTime(4100) })
    expect(result.current.highlightedIds).toEqual([])
  })

  it('si falla guardar muestra el error dentro del diálogo y no lo confunde con un error de lista', async () => {
    createData.mockRejectedValue(new Error('boom'))
    const { result } = render()
    fillValidForm(result)

    await act(async () => { result.current.handleSubmit(submitEvent) })

    expect(result.current.dialogError).toBe('No se pudo guardar el movimiento: boom')
    expect(result.current.listError).toBe('')
  })

  it('si falla eliminar muestra el error dentro del diálogo', async () => {
    deleteData.mockRejectedValue(new Error('boom'))
    const { result } = render()

    await act(async () => { result.current.handleDelete(1) })

    expect(result.current.dialogError).toBe('No se pudo eliminar el movimiento: boom')
    expect(result.current.listError).toBe('')
  })

  it('al cerrar el diálogo se limpia el error', async () => {
    createData.mockRejectedValue(new Error('boom'))
    const { result } = render()
    fillValidForm(result)
    await act(async () => { result.current.handleSubmit(submitEvent) })

    act(() => result.current.clickCloseModal())

    expect(result.current.dialogError).toBe('')
  })

  it('un fallo al cargar la lista se muestra como error de lista', () => {
    state.error = 'No se pudieron cargar los movimientos. Revisá tu conexión e intentá de nuevo.'
    const { result } = render()
    expect(result.current.listError).toBe(state.error)
  })
})
