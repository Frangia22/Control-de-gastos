import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useApi } from './useApi'

describe('useApi', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message: 'ok' })
    }))
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => (key === 'token' ? 'jwt-session' : null),
      setItem: vi.fn(),
      removeItem: vi.fn()
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('envía el token al crear un movimiento', async () => {
    const { result } = renderHook(() => useApi())

    await act(async () => {
      await result.current.createData({ amount: '100' })
    })

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('movements'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-session'
        })
      })
    )
  })

  it('envía el token al editar un movimiento', async () => {
    const { result } = renderHook(() => useApi())

    await act(async () => {
      await result.current.updateData(9, { amount: '163358' })
    })

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('movements/9'),
      expect.objectContaining({
        method: 'PUT',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-session'
        })
      })
    )
  })

  it('envía el token al borrar un movimiento', async () => {
    const { result } = renderHook(() => useApi())

    await act(async () => {
      await result.current.deleteData(9)
    })

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('movements/9'),
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-session'
        })
      })
    )
  })
})
