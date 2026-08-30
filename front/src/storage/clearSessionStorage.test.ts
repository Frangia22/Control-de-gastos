import { describe, expect, it, beforeEach } from 'vitest'
import { clearSessionStorage, SESSION_STORAGE_KEYS } from './clearSessionStorage'
import { setOnboardingDismissed, setThemePreference } from './uiPreferences'

describe('clearSessionStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('elimina solo claves de sesión', () => {
    SESSION_STORAGE_KEYS.forEach((key) => localStorage.setItem(key, 'x'))
    setThemePreference(42, 'dark')
    setOnboardingDismissed(42, true)

    clearSessionStorage()

    SESSION_STORAGE_KEYS.forEach((key) => {
      expect(localStorage.getItem(key)).toBeNull()
    })
    expect(localStorage.getItem('ft:42:themePreference')).toBe('dark')
    expect(localStorage.getItem('ft:42:aiConnections.onboardingDismissed')).toBe('true')
  })
})
