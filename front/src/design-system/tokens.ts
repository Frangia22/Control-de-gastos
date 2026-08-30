import rawTokens from './tokens.json'
import type { ThemePreference } from '../types/theme'

export interface DesignTokens {
  schemaVersion: number
  color: Record<string, { light: string; dark: string }>
  font: {
    sans: string
    size: Record<string, string>
    weight: Record<string, string>
  }
  spacing: Record<string, string>
  radius: Record<string, string>
  touchTargetMinPx: number
  chart: {
    palette: string[]
    paletteDark: string[]
  }
}

export const tokens = rawTokens as DesignTokens

export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system'

export default tokens
