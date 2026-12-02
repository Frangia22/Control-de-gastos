import { beforeEach, describe, expect, it } from 'vitest'
import { createElement, useContext } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { AuthContext, AuthProvider } from '../context/useAuth'
import { clearSessionStorage } from './clearSessionStorage'
import {
  BIOMETRIC_CREDENTIAL_ID_KEY,
  BIOMETRIC_ENABLED_KEY,
  BIOMETRIC_OFFER_DISMISSED_KEY,
  dismissBiometricOffer,
  isBiometricEnabled,
  isOfferDismissed,
  setBiometricEnabled
} from './biometricDevice'

function LogoutProbe () {
  const auth = useContext(AuthContext)
  return createElement('button', {
    type: 'button',
    onClick: () => { void auth.logout() }
  }, 'Salir')
}

describe('biometric device storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('guarda la activación y el descarte de la oferta', () => {
    expect(isBiometricEnabled()).toBe(false)
    expect(isOfferDismissed()).toBe(false)
    setBiometricEnabled('42')
    dismissBiometricOffer()
    expect(localStorage.getItem(BIOMETRIC_ENABLED_KEY)).toBe('true')
    expect(localStorage.getItem(BIOMETRIC_CREDENTIAL_ID_KEY)).toBe('42')
    expect(localStorage.getItem(BIOMETRIC_OFFER_DISMISSED_KEY)).toBe('true')
    expect(isBiometricEnabled()).toBe(true)
    expect(isOfferDismissed()).toBe(true)
  })

  it('conserva la biometría al limpiar la sesión y al cerrar sesión', () => {
    localStorage.setItem('token', 'jwt')
    localStorage.setItem('username', 'fran')
    setBiometricEnabled('42')
    dismissBiometricOffer()

    clearSessionStorage()
    expect(localStorage.getItem('token')).toBeNull()
    expect(isBiometricEnabled()).toBe(true)
    expect(isOfferDismissed()).toBe(true)

    localStorage.setItem('token', 'jwt')
    render(createElement(AuthProvider, null, createElement(LogoutProbe)))
    fireEvent.click(screen.getByRole('button', { name: 'Salir' }))
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem(BIOMETRIC_ENABLED_KEY)).toBe('true')
    expect(localStorage.getItem(BIOMETRIC_CREDENTIAL_ID_KEY)).toBe('42')
    expect(localStorage.getItem(BIOMETRIC_OFFER_DISMISSED_KEY)).toBe('true')
  })
})
