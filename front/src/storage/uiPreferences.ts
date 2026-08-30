import type { ThemePreference } from '../types/theme'
import { DEFAULT_THEME_PREFERENCE } from '../design-system/tokens'

const PREFIX = 'ft'

export function themePreferenceKey (userId: number): string {
  return `${PREFIX}:${userId}:themePreference`
}

export function onboardingDismissedKey (userId: number): string {
  return `${PREFIX}:${userId}:aiConnections.onboardingDismissed`
}

function parseThemePreference (value: string | null): ThemePreference {
  if (value === 'light' || value === 'dark' || value === 'system') return value
  return DEFAULT_THEME_PREFERENCE
}

export function getThemePreference (userId: number): ThemePreference {
  if (typeof window === 'undefined') return DEFAULT_THEME_PREFERENCE
  return parseThemePreference(localStorage.getItem(themePreferenceKey(userId)))
}

export function setThemePreference (userId: number, preference: ThemePreference): void {
  localStorage.setItem(themePreferenceKey(userId), preference)
}

export function getOnboardingDismissed (userId: number): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(onboardingDismissedKey(userId)) === 'true'
}

export function setOnboardingDismissed (userId: number, dismissed: boolean): void {
  localStorage.setItem(onboardingDismissedKey(userId), dismissed ? 'true' : 'false')
}

export function getStoredUserId (): number | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem('idUser')
  if (!raw) return null
  const id = Number(raw)
  return Number.isFinite(id) ? id : null
}
