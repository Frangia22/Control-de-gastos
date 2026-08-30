import { describe, expect, it, beforeEach } from 'vitest'
import {
  getThemePreference,
  setThemePreference,
  getOnboardingDismissed,
  setOnboardingDismissed,
  themePreferenceKey,
  onboardingDismissedKey
} from './uiPreferences'

describe('uiPreferences', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('aisla themePreference entre tenants', () => {
    setThemePreference(42, 'dark')
    setThemePreference(99, 'light')

    expect(getThemePreference(42)).toBe('dark')
    expect(getThemePreference(99)).toBe('light')
    expect(localStorage.getItem(themePreferenceKey(42))).toBe('dark')
    expect(localStorage.getItem(themePreferenceKey(99))).toBe('light')
  })

  it('aisla onboardingDismissed entre tenants', () => {
    setOnboardingDismissed(42, true)
    setOnboardingDismissed(99, false)

    expect(getOnboardingDismissed(42)).toBe(true)
    expect(getOnboardingDismissed(99)).toBe(false)
  })

  it('usa claves namespaced ft:{idUser}:', () => {
    setOnboardingDismissed(7, true)
    expect(onboardingDismissedKey(7)).toBe('ft:7:aiConnections.onboardingDismissed')
    expect(localStorage.getItem('ft:7:aiConnections.onboardingDismissed')).toBe('true')
  })

  it('default theme es system', () => {
    expect(getThemePreference(1)).toBe('system')
  })

  it('default onboarding es false', () => {
    expect(getOnboardingDismissed(1)).toBe(false)
  })
})
