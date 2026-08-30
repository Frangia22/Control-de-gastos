import type { ThemePreference } from './theme'

export interface UiPreferences {
  schemaVersion: 1
  userId: number
  themePreference: ThemePreference
  aiConnections: {
    onboardingDismissed: boolean
    onboardingDismissedAt: string | null
  }
}
