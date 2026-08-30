import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ThemePreference, ResolvedTheme } from '../types/theme'
import {
  getStoredUserId,
  getThemePreference,
  setThemePreference as persistThemePreference
} from '../storage/uiPreferences'
import { resolveTheme } from './resolveTheme'

export interface ThemeContextValue {
  preference: ThemePreference
  resolvedTheme: ResolvedTheme
  setThemePreference: (next: ThemePreference) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

function getSystemPrefersDark (): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function useThemeState (): ThemeContextValue {
  const userId = getStoredUserId()
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    userId ? getThemePreference(userId) : 'system'
  )
  const [systemPrefersDark, setSystemPrefersDark] = useState(getSystemPrefersDark)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (event: MediaQueryListEvent) => setSystemPrefersDark(event.matches)
    media.addEventListener('change', handler)
    return () => media.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    if (userId) {
      setPreferenceState(getThemePreference(userId))
    }
  }, [userId])

  const resolvedTheme: ResolvedTheme = useMemo(
    () => resolveTheme(preference, systemPrefersDark),
    [preference, systemPrefersDark]
  )

  const setThemePreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next)
    const id = getStoredUserId()
    if (id) persistThemePreference(id, next)
  }, [])

  return { preference, resolvedTheme, setThemePreference }
}

export function useTheme (): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (context) return context
  return useThemeState()
}
