import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/useAuth'
import { verifyToken } from '../services/auth.js'
import { setOnboardingDismissed, setThemePreference } from '../storage/uiPreferences'
import { Home } from './Home'

vi.mock('../services/auth.js', () => ({
  verifyToken: vi.fn()
}))

function renderHome () {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    </AuthProvider>
  )
}

describe('Home session', () => {
  beforeEach(() => {
    cleanup()
    localStorage.clear()
    vi.mocked(verifyToken).mockReset()
  })

  it('no borra las preferencias al visitar la landing sin token', () => {
    setThemePreference(7, 'dark')
    setOnboardingDismissed(7, true)

    renderHome()

    expect(localStorage.getItem('ft:7:themePreference')).toBe('dark')
    expect(localStorage.getItem('ft:7:aiConnections.onboardingDismissed')).toBe('true')
    expect(verifyToken).not.toHaveBeenCalled()
  })

  it('borra solo la sesión cuando el token expiró', async () => {
    localStorage.setItem('token', 'vencido')
    localStorage.setItem('username', 'ana')
    setThemePreference(7, 'light')
    vi.mocked(verifyToken).mockResolvedValue({ error: 'Token expirado' })

    renderHome()

    await vi.waitFor(() => {
      expect(localStorage.getItem('token')).toBeNull()
    })
    expect(localStorage.getItem('username')).toBeNull()
    expect(localStorage.getItem('ft:7:themePreference')).toBe('light')
  })
})