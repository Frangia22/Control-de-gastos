import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useContext } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthContext, AuthProvider } from '../../context/useAuth'
import { Sign } from '../../pages/Sign'
import { BiometricSettings } from '../account/BiometricSettings'
import { clearSessionStorage } from '../../storage/clearSessionStorage'
import * as biometricService from '../../services/biometric'

// Only the HTTP layer is mocked; @simplewebauthn/browser is the REAL library talking to a fake navigator.credentials.
vi.mock('../../services/auth', () => ({ signIn: vi.fn(), signUp: vi.fn() }))
vi.mock('../../services/biometric', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../services/biometric')>()
  return {
    ...original,
    getBiometricConfig: vi.fn(),
    createRegistrationOptions: vi.fn(),
    verifyRegistration: vi.fn(),
    createAuthenticationOptions: vi.fn(),
    verifyAuthentication: vi.fn(),
    listCredentials: vi.fn(),
    revokeCredential: vi.fn()
  }
})

import { signIn } from '../../services/auth'

const svc = vi.mocked(biometricService)
const VERIFY_MESSAGE = 'No pudimos verificar tu huella. Ingresá con tu contraseña.'
const OFFER_FAILURE = 'No pudimos activar la huella. Podés hacerlo después desde Cuenta.'
const KEYS = ['ft:biometric.enabled', 'ft:biometric.credentialId', 'ft:biometric.offerDismissed']

const session = { token: 'jwt-bio', decodedToken: { idUser: 3, username: 'fran', rol: 'user', permissions: ['viewMovements'] } }
const authOptions = { challengeId: 'c1', options: { challenge: 'YWJj', rpId: 'localhost', allowCredentials: [], userVerification: 'required', timeout: 60000 } }
const regOptions = {
  challengeId: 'r1',
  options: {
    challenge: 'YWJj',
    rp: { id: 'localhost', name: 'Finance Tracking' },
    user: { id: 'Nw', name: 'fran', displayName: 'fran' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' }
  }
}

function installWebAuthn (platformAvailable = true) {
  class FakePublicKeyCredential {
    static isUserVerifyingPlatformAuthenticatorAvailable = vi.fn().mockResolvedValue(platformAvailable)
  }
  vi.stubGlobal('PublicKeyCredential', FakePublicKeyCredential)
  const credentials = { get: vi.fn(), create: vi.fn() }
  Object.defineProperty(navigator, 'credentials', { value: credentials, configurable: true })
  return credentials
}

function Where () {
  const location = useLocation()
  return <div data-testid='where'>{location.pathname}{location.search}</div>
}

const authValue = (login = vi.fn(), token: string | null = null) => ({
  login, token, user: {}, logout: vi.fn(), verifyExpirationToken: vi.fn()
}) as never

function renderSign (login = vi.fn(), path = '/sign-in') {
  return render(
    <AuthContext.Provider value={authValue(login)}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path='/sign-in' element={<Sign title='Log in' to='/sign-up' />} />
          <Route path='*' element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

async function submitPassword () {
  fireEvent.change(await screen.findByLabelText('Email o username'), { target: { value: 'user@test.com' } })
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Abcdef1!' } })
  fireEvent.click(screen.getByRole('button', { name: /Iniciar sesión/ }))
}

describe('spec 005 front probes (real @simplewebauthn/browser)', () => {
  let credentials: ReturnType<typeof installWebAuthn>

  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
    credentials = installWebAuthn()
    svc.getBiometricConfig.mockResolvedValue({ enabled: true })
    svc.createAuthenticationOptions.mockResolvedValue(authOptions)
    svc.createRegistrationOptions.mockResolvedValue(regOptions)
    svc.listCredentials.mockResolvedValue([])
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  // RF-1
  it.each([
    ['server disabled', () => svc.getBiometricConfig.mockResolvedValue({ enabled: false })],
    ['config request fails', () => svc.getBiometricConfig.mockRejectedValue(new Error('boom'))],
    ['no platform authenticator', () => installWebAuthn(false)],
    ['no WebAuthn in browser', () => vi.stubGlobal('PublicKeyCredential', undefined)]
  ])('shows no biometric option when %s', async (_name, arrange) => {
    arrange()
    localStorage.setItem('ft:biometric.enabled', 'true')
    renderSign()
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(screen.queryByRole('button', { name: 'Ingresar con huella' })).not.toBeInTheDocument()
    vi.mocked(signIn).mockResolvedValue(session)
    await submitPassword()
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/dashboard'))
    expect(screen.queryByText('¿Querés ingresar con tu huella la próxima vez?')).not.toBeInTheDocument()
  })

  // RF-4
  it('shows «Ingresar con huella» before the password form, keeping the form visible', async () => {
    localStorage.setItem('ft:biometric.enabled', 'true')
    renderSign()
    const button = await screen.findByRole('button', { name: 'Ingresar con huella' })
    const email = screen.getByLabelText('Email o username')
    expect(button.compareDocumentPosition(email) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByLabelText('Contraseña')).toBeVisible()
  })

  it('does not show the button when the flag is missing, even if the server is enabled', async () => {
    renderSign()
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(screen.queryByRole('button', { name: 'Ingresar con huella' })).not.toBeInTheDocument()
  })

  it('signs in with the biometric session and honours ?next=', async () => {
    localStorage.setItem('ft:biometric.enabled', 'true')
    credentials.get.mockResolvedValue({
      id: 'abc', rawId: new Uint8Array([1]).buffer, type: 'public-key',
      response: {
        clientDataJSON: new Uint8Array([1]).buffer, authenticatorData: new Uint8Array([2]).buffer,
        signature: new Uint8Array([3]).buffer, userHandle: null
      },
      getClientExtensionResults: () => ({}), authenticatorAttachment: 'platform'
    })
    svc.verifyAuthentication.mockResolvedValue(session)
    const login = vi.fn()
    renderSign(login, '/sign-in?next=%2Fsavings')
    fireEvent.click(await screen.findByRole('button', { name: 'Ingresar con huella' }))
    await waitFor(() => expect(login).toHaveBeenCalledWith({ idUser: 3, username: 'fran', rol: 'user', permissions: ['viewMovements'], token: 'jwt-bio' }))
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/savings'))
  })

  it('user cancelling the device prompt (NotAllowedError through the real library) shows no error and keeps the form', async () => {
    localStorage.setItem('ft:biometric.enabled', 'true')
    credentials.get.mockRejectedValue(new DOMException('The operation either timed out or was not allowed.', 'NotAllowedError'))
    renderSign()
    fireEvent.click(await screen.findByRole('button', { name: 'Ingresar con huella' }))
    await waitFor(() => expect(credentials.get).toHaveBeenCalled())
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Ingresar con huella' })).toBeEnabled()
  })

  it('shows the server 401 message in an alert and leaves the password form usable', async () => {
    localStorage.setItem('ft:biometric.enabled', 'true')
    credentials.get.mockResolvedValue({
      id: 'abc', rawId: new Uint8Array([1]).buffer, type: 'public-key',
      response: { clientDataJSON: new Uint8Array([1]).buffer, authenticatorData: new Uint8Array([2]).buffer, signature: new Uint8Array([3]).buffer, userHandle: null },
      getClientExtensionResults: () => ({}), authenticatorAttachment: 'platform'
    })
    svc.verifyAuthentication.mockRejectedValue(new Error(VERIFY_MESSAGE))
    renderSign()
    fireEvent.click(await screen.findByRole('button', { name: 'Ingresar con huella' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(VERIFY_MESSAGE)
    expect(screen.getByLabelText('Contraseña')).toBeVisible()
  })

  // RF-2
  describe('offer after password sign-in', () => {
    async function reachOffer (login = vi.fn()) {
      vi.mocked(signIn).mockResolvedValue(session)
      renderSign(login)
      await new Promise((resolve) => setTimeout(resolve, 30))
      await submitPassword()
      return screen.findByText('¿Querés ingresar con tu huella la próxima vez?')
    }

    it('shows the exact title, text and the two actions, without a modal', async () => {
      const login = vi.fn()
      const title = await reachOffer(login)
      expect(title).toBeVisible()
      expect(screen.getByText('También funciona con el rostro, el PIN o el patrón de este dispositivo.')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Activar' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Ahora no' })).toBeEnabled()
      expect(document.querySelector('[role="dialog"], [aria-modal="true"], dialog')).toBeNull()
      expect(login).toHaveBeenCalled()
    })

    it('«Ahora no» continues to the destination and never offers again on this device', async () => {
      await reachOffer()
      fireEvent.click(screen.getByRole('button', { name: 'Ahora no' }))
      await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/dashboard'))
      expect(localStorage.getItem('ft:biometric.offerDismissed')).toBe('true')
      expect(localStorage.getItem('ft:biometric.enabled')).toBeNull()
      cleanup()
      vi.mocked(signIn).mockResolvedValue(session)
      renderSign()
      await new Promise((resolve) => setTimeout(resolve, 30))
      await submitPassword()
      await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/dashboard'))
      expect(screen.queryByText('¿Querés ingresar con tu huella la próxima vez?')).not.toBeInTheDocument()
    })

    it('«Activar» registers the credential, stores the local flag and continues', async () => {
      credentials.create.mockResolvedValue({
        id: 'abc', rawId: new Uint8Array([1]).buffer, type: 'public-key',
        response: {
          clientDataJSON: new Uint8Array([1]).buffer, attestationObject: new Uint8Array([2]).buffer,
          getTransports: () => ['internal'], getAuthenticatorData: () => new Uint8Array([3]).buffer,
          getPublicKey: () => null, getPublicKeyAlgorithm: () => -7
        },
        getClientExtensionResults: () => ({}), authenticatorAttachment: 'platform'
      })
      svc.verifyRegistration.mockResolvedValue({ id: 11, deviceLabel: 'Android', createdAt: '2026-12-02T00:00:00.000Z' })
      await reachOffer()
      fireEvent.click(screen.getByRole('button', { name: 'Activar' }))
      await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/dashboard'))
      expect(svc.verifyRegistration).toHaveBeenCalledWith(expect.objectContaining({ challengeId: 'r1', deviceLabel: expect.any(String) }))
      expect(localStorage.getItem('ft:biometric.enabled')).toBe('true')
      expect(localStorage.getItem('ft:biometric.credentialId')).toBe('11')
    })

    it('cancel or failure shows the exact message in an alert and still continues with the session', async () => {
      credentials.create.mockRejectedValue(new DOMException('cancelled', 'NotAllowedError'))
      await reachOffer()
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      fireEvent.click(screen.getByRole('button', { name: 'Activar' }))
      await act(async () => { await vi.advanceTimersByTimeAsync(10) })
      expect(screen.getByRole('alert')).toHaveTextContent(OFFER_FAILURE)
      expect(localStorage.getItem('ft:biometric.enabled')).toBeNull()
      await act(async () => { await vi.advanceTimersByTimeAsync(5000) })
      expect(screen.getByTestId('where')).toHaveTextContent('/dashboard')
    })
  })

  // RF-6
  it('logout and clearSessionStorage keep the device activation keys', async () => {
    KEYS.forEach((key) => localStorage.setItem(key, 'x'))
    clearSessionStorage()
    KEYS.forEach((key) => expect(localStorage.getItem(key)).toBe('x'))

    let logoutFn: () => Promise<void> = async () => {}
    const Probe = () => {
      logoutFn = useContext(AuthContext).logout
      return null
    }
    render(<AuthProvider><Probe /></AuthProvider>)
    localStorage.setItem('token', 't')
    await act(async () => { await logoutFn() })
    expect(localStorage.getItem('token')).toBeNull()
    KEYS.forEach((key) => expect(localStorage.getItem(key)).toBe('x'))
  })

  // RF-5
  describe('Account settings', () => {
    const rows = [
      { id: 11, deviceLabel: 'Android', createdAt: '2026-01-10T12:00:00.000Z', lastUsedAt: null },
      { id: 12, deviceLabel: 'iPhone', createdAt: '2026-02-10T12:00:00.000Z', lastUsedAt: '2026-03-01T12:00:00.000Z' }
    ]

    it('shows the section, the devices and «Activar en este dispositivo» when not activated here', async () => {
      svc.listCredentials.mockResolvedValue(rows)
      render(<BiometricSettings />)
      expect(await screen.findByRole('heading', { name: 'Ingreso con huella' })).toBeVisible()
      expect(await screen.findByText('Android')).toBeVisible()
      expect(screen.getByText('iPhone')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Activar en este dispositivo' })).toBeEnabled()
    })

    it('hides the section when unsupported', async () => {
      svc.getBiometricConfig.mockResolvedValue({ enabled: false })
      render(<BiometricSettings />)
      await new Promise((resolve) => setTimeout(resolve, 30))
      expect(screen.queryByRole('heading', { name: 'Ingreso con huella' })).not.toBeInTheDocument()
    })

    it('removing this device clears the local flag so the sign-in button disappears', async () => {
      localStorage.setItem('ft:biometric.enabled', 'true')
      localStorage.setItem('ft:biometric.credentialId', '11')
      svc.listCredentials.mockResolvedValue(rows)
      svc.revokeCredential.mockResolvedValue({ message: 'Dispositivo quitado' })
      render(<BiometricSettings />)
      fireEvent.click(await screen.findByRole('button', { name: 'Quitar Android' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Quitar' }))
      await waitFor(() => expect(svc.revokeCredential).toHaveBeenCalledWith(11))
      await waitFor(() => expect(localStorage.getItem('ft:biometric.enabled')).toBeNull())
      cleanup()
      renderSign()
      await new Promise((resolve) => setTimeout(resolve, 30))
      expect(screen.queryByRole('button', { name: 'Ingresar con huella' })).not.toBeInTheDocument()
    })

    it('removing ANOTHER device keeps this device activated', async () => {
      localStorage.setItem('ft:biometric.enabled', 'true')
      localStorage.setItem('ft:biometric.credentialId', '11')
      svc.listCredentials.mockResolvedValue(rows)
      svc.revokeCredential.mockResolvedValue({ message: 'Dispositivo quitado' })
      render(<BiometricSettings />)
      fireEvent.click(await screen.findByRole('button', { name: 'Quitar iPhone' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Quitar' }))
      await waitFor(() => expect(svc.revokeCredential).toHaveBeenCalledWith(12))
      expect(localStorage.getItem('ft:biometric.enabled')).toBe('true')
    })

    it('offers «Activar en este dispositivo» when the local flag points to a credential the server no longer lists', async () => {
      localStorage.setItem('ft:biometric.enabled', 'true')
      localStorage.setItem('ft:biometric.credentialId', '99')
      localStorage.setItem('ft:biometric.offerDismissed', 'true')
      svc.listCredentials.mockResolvedValue(rows)
      render(<BiometricSettings />)
      await screen.findByText('Android')
      expect(screen.getByRole('button', { name: 'Activar en este dispositivo' })).toBeEnabled()
      expect(localStorage.getItem('ft:biometric.enabled')).toBeNull()
      expect(localStorage.getItem('ft:biometric.credentialId')).toBeNull()
      expect(localStorage.getItem('ft:biometric.offerDismissed')).toBe('true')
    })
  })
})
