import { type ReactNode, useEffect } from 'react'
import { ThemeContext, useThemeState } from './useTheme'

export function ThemeProvider ({ children }: { children: ReactNode }) {
  const theme = useThemeState()

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme.resolvedTheme === 'dark')
    root.dataset.theme = theme.resolvedTheme
  }, [theme.resolvedTheme])

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  )
}
