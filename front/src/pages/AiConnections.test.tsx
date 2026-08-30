import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import AiConnections from './AiConnections'
import { AuthContext } from '../context/useAuth'

vi.mock('../hooks/useMcpConnections', () => ({
  useMcpConnections: vi.fn()
}))

vi.mock('../services/mcpConnections', () => ({
  buildOAuthAuthorizeUrl: vi.fn(() => 'http://localhost:4001/v1/mcp/oauth/authorize?test=1')
}))

import { useMcpConnections } from '../hooks/useMcpConnections'

const authValue = {
  token: 'jwt-test',
  login: vi.fn(),
  logout: vi.fn(),
  verifyExpirationToken: () => true,
  idUser: 1,
  username: 'test',
  rol: 'user',
  permissions: []
}

function renderPage () {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter>
        <AiConnections />
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

describe('AiConnections wizard', () => {
  beforeEach(() => {
    vi.mocked(useMcpConnections).mockReturnValue({
      connections: [],
      setup: {
        mcpUrl: 'http://localhost:4001/v1/mcp',
        oauthDiscoveryUrl: 'http://localhost:4001/.well-known/oauth-authorization-server',
        clients: [{ clientId: 'cursor-desktop', label: 'Cursor', mcpJsonOAuth: {}, mcpJsonPat: {} }]
      },
      loading: false,
      error: '',
      refresh: vi.fn(),
      revoke: vi.fn(),
      createPat: vi.fn()
    })
  })

  it('muestra tabs OAuth y Token', () => {
    renderPage()
    expect(screen.getByRole('tab', { name: /Conectar con OAuth/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Token de acceso/i })).toBeInTheDocument()
  })

  it('incluye sección Probar conexión y FAQ', () => {
    renderPage()
    expect(screen.getAllByRole('heading', { name: /Probar conexión/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/listMovements/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Errores frecuentes/i).length).toBeGreaterThan(0)
  })
})
