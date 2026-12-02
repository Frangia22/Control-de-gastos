import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { startRegistration } from '@simplewebauthn/browser'
import { BiometricOffer } from './BiometricOffer'
import { createRegistrationOptions, verifyRegistration } from '../../services/biometric'
import { isBiometricEnabled, isOfferDismissed } from '../../storage/biometricDevice'

vi.mock('@simplewebauthn/browser', () => ({
  startRegistration: vi.fn()
}))

vi.mock('../../services/biometric', () => ({
  createRegistrationOptions: vi.fn(),
  verifyRegistration: vi.fn(),
  currentDeviceLabel: () => 'Android'
}))

const FAILURE = 'No pudimos activar la huella. Podés hacerlo después desde Cuenta.'

describe('BiometricOffer', () => {
  const onContinue = vi.fn()

  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
    onContinue.mockClear()
    vi.mocked(createRegistrationOptions).mockResolvedValue({
      challengeId: 'challenge-1',
      options: { challenge: 'abc' }
    })
    vi.mocked(startRegistration).mockResolvedValue({ id: 'cred' } as never)
    vi.mocked(verifyRegistration).mockResolvedValue({
      id: 9,
      deviceLabel: 'Android',
      createdAt: '2026-03-01T00:00:00.000Z'
    })
  })

  function renderOffer () {
    return render(<BiometricOffer onContinue={onContinue} />)
  }

  it('muestra los textos de la oferta y no es un modal', () => {
    renderOffer()
    expect(screen.getByRole('heading', { name: '¿Querés ingresar con tu huella la próxima vez?' })).toBeInTheDocument()
    expect(screen.getByText('También funciona con el rostro, el PIN o el patrón de este dispositivo.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Activar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ahora no' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Ahora no descarta la oferta y continúa', () => {
    renderOffer()
    fireEvent.click(screen.getByRole('button', { name: 'Ahora no' }))
    expect(isOfferDismissed()).toBe(true)
    expect(onContinue).toHaveBeenCalledOnce()
    expect(startRegistration).not.toHaveBeenCalled()
  })

  it('Activar registra la credencial y continúa', async () => {
    renderOffer()
    fireEvent.click(screen.getByRole('button', { name: 'Activar' }))
    await vi.waitFor(() => expect(onContinue).toHaveBeenCalled())
    expect(isBiometricEnabled()).toBe(true)
    expect(localStorage.getItem('ft:biometric.credentialId')).toBe('9')
  })

  it('si la activación falla, avisa y continúa con la sesión', async () => {
    vi.mocked(startRegistration).mockRejectedValue(new Error('boom'))
    renderOffer()
    fireEvent.click(screen.getByRole('button', { name: 'Activar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(FAILURE)
    expect(onContinue).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(onContinue).toHaveBeenCalledOnce(), { timeout: 3000 })
    expect(isBiometricEnabled()).toBe(false)
  })

  it('si la persona cancela la activación, avisa y continúa', async () => {
    const cancelled = new Error('cancel')
    cancelled.name = 'NotAllowedError'
    vi.mocked(startRegistration).mockRejectedValue(cancelled)
    renderOffer()
    fireEvent.click(screen.getByRole('button', { name: 'Activar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(FAILURE)
    await vi.waitFor(() => expect(onContinue).toHaveBeenCalledOnce(), { timeout: 3000 })
  })
})
