import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { startAuthentication } from '@simplewebauthn/browser'
import { AuthContext } from '../../context/useAuth'
import { useBiometricSupport } from '../../hooks/useBiometricSupport'
import { createAuthenticationOptions, verifyAuthentication } from '../../services/biometric'
import { setBiometricEnabled } from '../../storage/biometricDevice'
import { BiometricSignInButton } from './BiometricSignInButton'

vi.mock('@simplewebauthn/browser', () => ({
  startAuthentication: vi.fn()
}))

vi.mock('../../hooks/useBiometricSupport', () => ({
  useBiometricSupport: vi.fn()
}))

vi.mock('../../services/biometric', () => ({
  createAuthenticationOptions: vi.fn(),
  verifyAuthentication: vi.fn()
}))

const login = vi.fn()

function renderButton () {
  return render(
    <AuthContext.Provider value={{
      login,
      token: null,
      user: {},
      logout: vi.fn(),
      verifyExpirationToken: vi.fn()
    }}>
      <MemoryRouter initialEntries={['/sign-in?next=%2Fsavings']}>
        <Routes>
          <Route path='/sign-in' element={<BiometricSignInButton />} />
          <Route path='/savings' element={<div>destino-ahorros</div>} />
          <Route path='/dashboard' element={<div>destino-dashboard</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

describe('BiometricSignInButton', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
    login.mockClear()
    vi.mocked(useBiometricSupport).mockReturnValue({ supported: true, loading: false })
    vi.mocked(createAuthenticationOptions).mockResolvedValue({
      challengeId: 'challenge-1',
      options: { challenge: 'abc' }
    })
    vi.mocked(startAuthentication).mockResolvedValue({ id: 'cred' } as never)
    vi.mocked(verifyAuthentication).mockResolvedValue({
      token: 'jwt-bio',
      decodedToken: { idUser: 3, username: 'fran', rol: 'user', permissions: ['viewMovements'] }
    })
  })

  it('no se muestra sin soporte o sin la bandera local', () => {
    vi.mocked(useBiometricSupport).mockReturnValue({ supported: false, loading: false })
    setBiometricEnabled('4')
    const hidden = renderButton()
    expect(screen.queryByRole('button', { name: 'Ingresar con huella' })).not.toBeInTheDocument()
    hidden.unmount()

    vi.mocked(useBiometricSupport).mockReturnValue({ supported: true, loading: false })
    localStorage.clear()
    renderButton()
    expect(screen.queryByRole('button', { name: 'Ingresar con huella' })).not.toBeInTheDocument()
  })

  it('ingresa con huella y redirige', async () => {
    setBiometricEnabled('4')
    renderButton()
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar con huella' }))
    expect(await screen.findByText('destino-ahorros')).toBeInTheDocument()
    expect(startAuthentication).toHaveBeenCalledWith({ optionsJSON: { challenge: 'abc' } })
    expect(login).toHaveBeenCalledWith({
      idUser: 3,
      username: 'fran',
      rol: 'user',
      permissions: ['viewMovements'],
      token: 'jwt-bio'
    })
  })

  it('no muestra error si la persona cancela', async () => {
    setBiometricEnabled('4')
    const cancelled = new Error('The operation either timed out or was not allowed.')
    cancelled.name = 'NotAllowedError'
    vi.mocked(startAuthentication).mockRejectedValue(cancelled)
    renderButton()
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar con huella' }))
    await screen.findByRole('button', { name: 'Ingresar con huella' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('muestra el mensaje del servidor si la verificación falla', async () => {
    setBiometricEnabled('4')
    vi.mocked(verifyAuthentication).mockRejectedValue(new Error('No pudimos verificar tu huella. Ingresá con tu contraseña.'))
    renderButton()
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar con huella' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos verificar tu huella. Ingresá con tu contraseña.')
    expect(screen.queryByText('destino-ahorros')).not.toBeInTheDocument()
  })
})
