import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../context/useAuth'
import { useBiometricSupport } from '../hooks/useBiometricSupport'
import { Sign } from './Sign'
import { signIn, signUp } from '../services/auth'

vi.mock('../services/auth', () => ({
  signIn: vi.fn(),
  signUp: vi.fn()
}))

vi.mock('../hooks/useBiometricSupport', () => ({
  useBiometricSupport: vi.fn(() => ({ supported: false, loading: false }))
}))

const login = vi.fn()

function renderAt (path: string, title: string, to: string) {
  const isSignUp = title === 'Sign Up'
  return render(
    <AuthContext.Provider value={{
      login,
      token: 'session',
      user: { username: null, rol: null, permissions: null },
      logout: vi.fn(),
      verifyExpirationToken: vi.fn()
    }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path='/sign-in' element={isSignUp ? <div>destino-ingreso</div> : <Sign title={title} to={to} />} />
          <Route path='/sign-up' element={isSignUp ? <Sign title={title} to={to} /> : <div>destino-registro</div>} />
          <Route path='/dashboard' element={<div>destino-dashboard</div>} />
          <Route path='/savings' element={<div>destino-ahorros</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

async function fillCredentials () {
  fireEvent.change(screen.getByLabelText('Email o username'), { target: { value: 'user@test.com' } })
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Abcdef1!' } })
}

describe('Sign password flow', () => {
  beforeEach(() => {
    login.mockClear()
    localStorage.clear()
    vi.mocked(signIn).mockReset()
    vi.mocked(signUp).mockReset()
    vi.mocked(useBiometricSupport).mockReturnValue({ supported: false, loading: false })
  })

  afterEach(() => {
    cleanup()
  })

  it('ayuda a los gestores de contraseñas con el autocompletado correcto', () => {
    renderAt('/sign-in', 'Log in', '/sign-up')
    expect(screen.getByLabelText('Email o username')).toHaveAttribute('autocomplete', 'username')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('autocomplete', 'current-password')
    cleanup()
    renderAt('/sign-up', 'Sign Up', '/sign-in')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('autocomplete', 'new-password')
  })

  it('usa los colores del tema y no fija el modo oscuro', () => {
    const { container } = renderAt('/sign-in', 'Log in', '/sign-up')
    expect(container.innerHTML).not.toMatch(/bg-slate-9|text-slate-50|bg-green-600|shadow-black|backdrop-blur/)
  })

  it('el acceso por contraseña vive en un form con h1 único', () => {
    renderAt('/sign-in', 'Log in', '/sign-up')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Olvidé mi contraseña' })).toHaveAttribute('href', '/forgot-password')
  })

  it('ingresa con contraseña, guarda la sesión y va al dashboard', async () => {
    vi.mocked(signIn).mockResolvedValue({
      token: 'jwt-1',
      decodedToken: {
        idUser: 3,
        username: 'fran',
        rol: 'user',
        permissions: ['viewMovements']
      }
    })
    renderAt('/sign-in', 'Log in', '/sign-up')
    await fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(await screen.findByText('destino-dashboard')).toBeInTheDocument()
    expect(signIn).toHaveBeenCalledWith({ email: 'user@test.com', password: 'Abcdef1!' })
    expect(login).toHaveBeenCalledWith({
      idUser: 3,
      username: 'fran',
      rol: 'user',
      permissions: ['viewMovements'],
      token: 'jwt-1'
    })
  })

  it('respeta el destino next del ingreso con contraseña', async () => {
    vi.mocked(signIn).mockResolvedValue({
      token: 'jwt-1',
      decodedToken: { idUser: 3, username: 'fran', rol: 'user', permissions: [] }
    })
    renderAt('/sign-in?next=%2Fsavings', 'Log in', '/sign-up')
    await fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByText('destino-ahorros')).toBeInTheDocument()
  })

  it('muestra el error del servidor al ingresar', async () => {
    vi.mocked(signIn).mockResolvedValue({ error: 'Usuario o contraseña incorrectos' })
    renderAt('/sign-in', 'Log in', '/sign-up')
    await fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByText('Error al ingresar, Usuario o contraseña incorrectos')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('muestra el error de la promesa al ingresar', async () => {
    vi.mocked(signIn).mockRejectedValue(new Error('fallo'))
    renderAt('/sign-in', 'Log in', '/sign-up')
    await fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByText('Error al ingresar, Error: fallo')).toBeInTheDocument()
  })

  it('crea la cuenta y vuelve al ingreso', async () => {
    vi.mocked(signUp).mockResolvedValue({ message: 'User created' })
    renderAt('/sign-up', 'Sign Up', '/sign-in')
    await fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(await screen.findByText('Usuario creado, iniciando sesión en 2s...')).toBeInTheDocument()
    expect(signUp).toHaveBeenCalledWith({ email: 'user@test.com', password: 'Abcdef1!' })
    expect(await screen.findByText('destino-ingreso', {}, { timeout: 3000 })).toBeInTheDocument()
  })

  it('ofrece la huella después del ingreso con contraseña sin irse todavía', async () => {
    vi.mocked(useBiometricSupport).mockReturnValue({ supported: true, loading: false })
    vi.mocked(signIn).mockResolvedValue({
      token: 'jwt-1',
      decodedToken: { idUser: 3, username: 'fran', rol: 'user', permissions: [] }
    })
    renderAt('/sign-in', 'Log in', '/sign-up')
    await fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(await screen.findByRole('heading', { name: '¿Querés ingresar con tu huella la próxima vez?' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText('destino-dashboard')).not.toBeInTheDocument()
    expect(login).toHaveBeenCalled()
  })

  it('muestra el error al crear la cuenta', async () => {
    vi.mocked(signUp).mockRejectedValue(new Error('duplicado'))
    renderAt('/sign-up', 'Sign Up', '/sign-in')
    await fillCredentials()
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(await screen.findByText('Error al crear el usuario, duplicado')).toBeInTheDocument()
  })
})
