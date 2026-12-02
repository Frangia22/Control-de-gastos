import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/useAuth'
import { verifyToken } from '../services/auth.js'
import { setThemePreference } from '../storage/uiPreferences'
import ProtectedRoute from './ProtectedRoute'

vi.mock('../services/auth.js', () => ({
  verifyToken: vi.fn()
}))

function renderAtDashboard () {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path='/dashboard'
            element={
              <ProtectedRoute permission='viewMovements'>
                <h1>Panel</h1>
              </ProtectedRoute>
            }
          />
          <Route path='/sign-in' element={<h1>Ingreso</h1>} />
          <Route path='/forbidden' element={<h1>Prohibido</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    cleanup()
    localStorage.clear()
    vi.mocked(verifyToken).mockReset()
  })

  it('muestra la ruta cuando el token sigue vigente', async () => {
    localStorage.setItem('token', 'vigente')
    localStorage.setItem('permissions', 'viewMovements')
    vi.mocked(verifyToken).mockResolvedValue({ message: 'User authenticado' })

    renderAtDashboard()

    expect(await screen.findByRole('heading', { name: 'Panel' })).toBeInTheDocument()
    await waitFor(() => {
      expect(verifyToken).toHaveBeenCalledWith('vigente')
    })
    expect(localStorage.getItem('token')).toBe('vigente')
  })

  it('redirige a ingreso y borra solo la sesión cuando el token expiró', async () => {
    localStorage.setItem('token', 'vencido')
    localStorage.setItem('username', 'ana')
    localStorage.setItem('permissions', 'viewMovements')
    setThemePreference(7, 'dark')
    vi.mocked(verifyToken).mockResolvedValue({ error: 'Token expirado' })

    renderAtDashboard()

    expect(await screen.findByRole('heading', { name: 'Ingreso' })).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('username')).toBeNull()
    expect(localStorage.getItem('ft:7:themePreference')).toBe('dark')
  })

  it('redirige a ingreso sin consultar el servidor cuando no hay token', () => {
    renderAtDashboard()

    expect(screen.getByRole('heading', { name: 'Ingreso' })).toBeInTheDocument()
    expect(verifyToken).not.toHaveBeenCalled()
  })

  it('redirige a prohibido cuando el token es válido y falta el permiso', async () => {
    localStorage.setItem('token', 'vigente')
    localStorage.setItem('permissions', 'viewUsers')
    vi.mocked(verifyToken).mockResolvedValue({ message: 'User authenticado' })

    renderAtDashboard()

    expect(await screen.findByRole('heading', { name: 'Prohibido' })).toBeInTheDocument()
  })

  it('no borra un token nuevo si la verificación del anterior responde vencido', async () => {
    localStorage.setItem('token', 'viejo')
    localStorage.setItem('permissions', 'viewMovements')
    let resolveOld: (value: { error: string }) => void = () => {}
    vi.mocked(verifyToken).mockImplementation((checked: string) => {
      if (checked === 'viejo') {
        return new Promise((resolve) => {
          resolveOld = resolve
        })
      }
      return Promise.resolve({ message: 'User authenticado' })
    })

    renderAtDashboard()
    await screen.findByRole('heading', { name: 'Panel' })

    localStorage.setItem('token', 'nuevo')
    resolveOld({ error: 'Token expirado' })

    await waitFor(() => {
      expect(verifyToken).toHaveBeenCalledWith('viejo')
    })
    expect(localStorage.getItem('token')).toBe('nuevo')
    expect(screen.getByRole('heading', { name: 'Panel' })).toBeInTheDocument()
  })
})
