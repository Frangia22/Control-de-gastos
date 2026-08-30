import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useMcpConnections } from './useMcpConnections'

vi.mock('../services/mcpConnections', () => ({
  listConnections: vi.fn(),
  revokeConnection: vi.fn(),
  listPersonalAccessTokens: vi.fn(),
  createPersonalAccessToken: vi.fn(),
  revokePersonalAccessToken: vi.fn(),
  getMcpSetup: vi.fn()
}))

import {
  listConnections,
  revokeConnection,
  listPersonalAccessTokens,
  createPersonalAccessToken,
  revokePersonalAccessToken,
  getMcpSetup
} from '../services/mcpConnections'

describe('useMcpConnections', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(listPersonalAccessTokens).mockResolvedValue([])
    vi.mocked(getMcpSetup).mockResolvedValue({
      mcpUrl: 'http://localhost:4001/v1/mcp',
      oauthDiscoveryUrl: 'http://localhost:4001/.well-known/oauth-authorization-server',
      clients: []
    })
  })

  it('carga lista vacía', async () => {
    vi.mocked(listConnections).mockResolvedValue([])
    const { result } = renderHook(() => useMcpConnections())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.connections).toEqual([])
  })

  it('revoca conexión OAuth exitosamente', async () => {
    vi.mocked(listConnections).mockResolvedValue([
      { id: 1, clientId: 'cursor-desktop', clientLabel: 'Cursor', createdAt: '2026-01-01', status: 'active' }
    ])
    vi.mocked(revokeConnection).mockResolvedValue(null)

    const { result } = renderHook(() => useMcpConnections())
    await waitFor(() => expect(result.current.loading).toBe(false))

    const item = result.current.connections[0]
    await act(async () => {
      await result.current.revoke(item)
    })

    expect(revokeConnection).toHaveBeenCalledWith(1)
    expect(result.current.connections).toEqual([])
  })

  it('crea PAT y lo agrega a la lista', async () => {
    vi.mocked(listConnections).mockResolvedValue([])
    vi.mocked(createPersonalAccessToken).mockResolvedValue({
      id: 9,
      label: 'Notebook',
      tokenPrefix: 'ft_pat_abcd',
      createdAt: '2026-08-29T00:00:00.000Z',
      token: 'ft_pat_secret'
    })

    const { result } = renderHook(() => useMcpConnections())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.createPat('Notebook')
    })

    expect(createPersonalAccessToken).toHaveBeenCalledWith('Notebook')
    expect(result.current.connections).toHaveLength(1)
    expect(result.current.connections[0].connectionType).toBe('pat')
  })

  it('revoca PAT', async () => {
    vi.mocked(listConnections).mockResolvedValue([])
    vi.mocked(listPersonalAccessTokens).mockResolvedValue([
      { id: 2, label: 'Token', tokenPrefix: 'ft_pat_xyz', createdAt: '2026-01-01' }
    ])
    vi.mocked(revokePersonalAccessToken).mockResolvedValue(null)

    const { result } = renderHook(() => useMcpConnections())
    await waitFor(() => expect(result.current.loading).toBe(false))

    const item = result.current.connections[0]
    await act(async () => {
      await result.current.revoke(item)
    })

    expect(revokePersonalAccessToken).toHaveBeenCalledWith(2)
    expect(result.current.connections).toEqual([])
  })

  it('expone error de API', async () => {
    vi.mocked(listConnections).mockRejectedValue(new Error('Fallo de red'))
    const { result } = renderHook(() => useMcpConnections())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Fallo de red')
  })
})
