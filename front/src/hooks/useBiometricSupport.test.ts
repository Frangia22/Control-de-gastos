import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { browserSupportsWebAuthn, platformAuthenticatorIsAvailable } from '@simplewebauthn/browser'
import { getBiometricConfig } from '../services/biometric'
import { useBiometricSupport } from './useBiometricSupport'

vi.mock('@simplewebauthn/browser', () => ({
  browserSupportsWebAuthn: vi.fn(),
  platformAuthenticatorIsAvailable: vi.fn()
}))

vi.mock('../services/biometric', () => ({
  getBiometricConfig: vi.fn()
}))

describe('useBiometricSupport', () => {
  beforeEach(() => {
    vi.mocked(browserSupportsWebAuthn).mockReset()
    vi.mocked(platformAuthenticatorIsAvailable).mockReset()
    vi.mocked(getBiometricConfig).mockReset()
  })

  it('está disponible cuando el navegador, el autenticador y el servidor coinciden', async () => {
    vi.mocked(browserSupportsWebAuthn).mockReturnValue(true)
    vi.mocked(platformAuthenticatorIsAvailable).mockResolvedValue(true)
    vi.mocked(getBiometricConfig).mockResolvedValue({ enabled: true })

    const { result } = renderHook(() => useBiometricSupport())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.supported).toBe(true)
  })

  it('no ofrece biometría sin autenticador de plataforma', async () => {
    vi.mocked(browserSupportsWebAuthn).mockReturnValue(true)
    vi.mocked(platformAuthenticatorIsAvailable).mockResolvedValue(false)
    vi.mocked(getBiometricConfig).mockResolvedValue({ enabled: true })

    const { result } = renderHook(() => useBiometricSupport())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.supported).toBe(false)
  })

  it('no ofrece biometría si el servidor tiene la feature apagada', async () => {
    vi.mocked(browserSupportsWebAuthn).mockReturnValue(true)
    vi.mocked(platformAuthenticatorIsAvailable).mockResolvedValue(true)
    vi.mocked(getBiometricConfig).mockResolvedValue({ enabled: false })

    const { result } = renderHook(() => useBiometricSupport())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.supported).toBe(false)
  })
})
