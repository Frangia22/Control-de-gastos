import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useMcpConnections } from './useMcpConnections'

vi.mock('../services/mcpConnections', () => ({
  listConnections: vi.fn(),
  revokeConnection: vi.fn()
}))

import { listConnections, revokeConnection } from '../services/mcpConnections'

describe('useMcpConnections', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('carga lista vacía', async () => {
    vi.mocked(listConnections).mockResolvedValue([])
    const { result } = renderHook(() => useMcpConnections())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.connections).toEqual([])
  })

  it('revoca conexión exitosamente', async () => {
    vi.mocked(listConnections).mockResolvedValue([
      { id: 1, clientId: 'cursor-desktop', clientLabel: 'Cursor', createdAt: '2026-01-01', status: 'active' }
    ])
    vi.mocked(revokeConnection).mockResolvedValue(null)

    const { result } = renderHook(() => useMcpConnections())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.revoke(1)
    })

    expect(revokeConnection).toHaveBeenCalledWith(1)
    expect(result.current.connections).toEqual([])
  })

  it('expone error de API', async () => {
    vi.mocked(listConnections).mockRejectedValue(new Error('Fallo de red'))
    const { result } = renderHook(() => useMcpConnections())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Fallo de red')
  })
})
