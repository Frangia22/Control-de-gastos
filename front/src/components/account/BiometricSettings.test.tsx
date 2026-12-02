import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { startRegistration } from '@simplewebauthn/browser'
import { useBiometricSupport } from '../../hooks/useBiometricSupport'
import {
  createRegistrationOptions,
  listCredentials,
  revokeCredential,
  verifyRegistration
} from '../../services/biometric'
import {
  BIOMETRIC_OFFER_DISMISSED_KEY,
  isBiometricEnabled,
  setBiometricEnabled
} from '../../storage/biometricDevice'
import { BiometricSettings } from './BiometricSettings'

vi.mock('@simplewebauthn/browser', () => ({
  startRegistration: vi.fn()
}))

vi.mock('../../hooks/useBiometricSupport', () => ({
  useBiometricSupport: vi.fn()
}))

vi.mock('../../services/biometric', () => ({
  createRegistrationOptions: vi.fn(),
  verifyRegistration: vi.fn(),
  listCredentials: vi.fn(),
  revokeCredential: vi.fn(),
  currentDeviceLabel: () => 'Android'
}))

const credentials = [
  {
    id: 4,
    deviceLabel: 'Android',
    createdAt: '2026-03-01T00:00:00.000Z',
    lastUsedAt: null
  }
]

describe('BiometricSettings', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
    vi.mocked(useBiometricSupport).mockReturnValue({ supported: true, loading: false })
    vi.mocked(listCredentials).mockResolvedValue(credentials)
    vi.mocked(revokeCredential).mockResolvedValue({ message: 'Dispositivo quitado' })
    vi.mocked(createRegistrationOptions).mockResolvedValue({
      challengeId: 'challenge-1',
      options: { challenge: 'abc' }
    })
    vi.mocked(startRegistration).mockResolvedValue({ id: 'cred' } as never)
    vi.mocked(verifyRegistration).mockResolvedValue({
      id: 8,
      deviceLabel: 'Android',
      createdAt: '2026-03-02T00:00:00.000Z'
    })
  })

  it('lista los dispositivos y permite activar este', async () => {
    vi.mocked(listCredentials)
      .mockResolvedValueOnce(credentials)
      .mockResolvedValue([
        ...credentials,
        {
          id: 8,
          deviceLabel: 'Android',
          createdAt: '2026-03-02T00:00:00.000Z',
          lastUsedAt: null
        }
      ])
    render(<BiometricSettings />)
    expect(await screen.findByRole('heading', { name: 'Ingreso con huella' })).toBeInTheDocument()
    expect(screen.getByText('Android')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Activar en este dispositivo' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Activar en este dispositivo' }))
    await vi.waitFor(() => expect(isBiometricEnabled()).toBe(true))
    expect(localStorage.getItem('ft:biometric.credentialId')).toBe('8')
  })

  it('no limpia la bandera local si el listado falla', async () => {
    setBiometricEnabled('99')
    localStorage.setItem(BIOMETRIC_OFFER_DISMISSED_KEY, 'true')
    vi.mocked(listCredentials).mockRejectedValue(new Error('network'))

    render(<BiometricSettings />)

    expect(await screen.findByRole('heading', { name: 'Ingreso con huella' })).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(screen.queryByRole('button', { name: 'Activar en este dispositivo' })).not.toBeInTheDocument()
    expect(isBiometricEnabled()).toBe(true)
    expect(localStorage.getItem('ft:biometric.credentialId')).toBe('99')
    expect(localStorage.getItem(BIOMETRIC_OFFER_DISMISSED_KEY)).toBe('true')
  })

  it('quitar este dispositivo limpia la bandera local', async () => {
    setBiometricEnabled('4')
    render(<BiometricSettings />)
    fireEvent.click(await screen.findByRole('button', { name: 'Quitar Android' }))
    fireEvent.click(screen.getByRole('button', { name: /^Quitar$/ }))
    await vi.waitFor(() => expect(isBiometricEnabled()).toBe(false))
    expect(revokeCredential).toHaveBeenCalledWith(4)
    expect(localStorage.getItem('ft:biometric.credentialId')).toBeNull()
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = render(<BiometricSettings />)
    await screen.findByText('Android')
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })
})