import { afterEach, describe, it, expect, vi, beforeEach } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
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
  user: { username: 'test', rol: 'User', permissions: '' },
  token: 'jwt-test',
  login: vi.fn(),
  logout: vi.fn(),
  verifyExpirationToken: async () => {}
}

function renderPage () {
  localStorage.setItem('idUser', '1')
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter>
        <AiConnections />
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

describe('AiConnections wizard', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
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

  it('explica el conector de Grok con la URL pública y Bearer, sin X-API-Key', () => {
    renderPage()
    fireEvent.click(screen.getByRole('tab', { name: /Token de acceso/i }))
    expect(screen.getByRole('heading', { name: 'Grok' })).toBeInTheDocument()
    expect(screen.getByText('http://localhost:4001/v1/mcp')).toBeInTheDocument()
    expect(screen.getByText(/Authorization: Bearer ft_pat_/)).toBeInTheDocument()
    expect(screen.queryByText(/X-API-Key/)).not.toBeInTheDocument()
    expect(screen.queryByText(/OAuth para Grok/i)).not.toBeInTheDocument()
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

  it('muestra checklist y permite descartarlo', () => {
    renderPage()
    expect(screen.getAllByRole('heading', { name: /Primeros pasos con Conexiones IA/i }).length).toBeGreaterThan(0)
    fireEvent.click(screen.getAllByRole('button', { name: /Descartar/i })[0])
    expect(screen.getByRole('button', { name: /Ver guía de nuevo/i })).toBeInTheDocument()
    expect(localStorage.getItem('ft:1:aiConnections.onboardingDismissed')).toBe('true')
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderPage()
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
