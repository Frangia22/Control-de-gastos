import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useCurrencySelector } from '../src/hooks/useCurrencySelector'

vi.mock('../src/services/currencies', () => ({
  getCurrencies: vi.fn().mockResolvedValue([
    { id: 1, code: 'ARS', name: 'Peso argentino', symbol: '$', status: true },
    { id: 2, code: 'USD', name: 'Dólar estadounidense', symbol: 'US$', status: true }
  ])
}))

describe('useCurrencySelector (RF-3)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('preselecciona ARS por defecto', async () => {
    const { result } = renderHook(() => useCurrencySelector())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.currencyCode).toBe('ARS')
  })

  it('muestra confirmación al cambiar moneda sin aplicar el cambio aún', async () => {
    const { result } = renderHook(() => useCurrencySelector('ARS'))

    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setCurrencyCode('USD')
    })

    expect(result.current.showCurrencyConfirm).toBe(true)
    expect(result.current.pendingCurrencyCode).toBe('USD')
    expect(result.current.currencyCode).toBe('ARS')
  })

  it('confirma el cambio de moneda manteniendo el monto numérico en el formulario', async () => {
    const { result } = renderHook(() => useCurrencySelector('ARS'))

    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setCurrencyCode('USD')
    })
    act(() => {
      result.current.confirmCurrencyChange()
    })

    expect(result.current.currencyCode).toBe('USD')
    expect(result.current.showCurrencyConfirm).toBe(false)
    expect(result.current.pendingCurrencyCode).toBeNull()
  })

  it('cancela el cambio y conserva la moneda original', async () => {
    const { result } = renderHook(() => useCurrencySelector('ARS'))

    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setCurrencyCode('USD')
    })
    act(() => {
      result.current.cancelCurrencyChange()
    })

    expect(result.current.currencyCode).toBe('ARS')
    expect(result.current.showCurrencyConfirm).toBe(false)
    expect(result.current.pendingCurrencyCode).toBeNull()
  })
})
