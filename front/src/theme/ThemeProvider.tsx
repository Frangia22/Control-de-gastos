import { type ReactNode, useEffect } from 'react'
import { useTheme } from './useTheme'

export function ThemeProvider ({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.dataset.theme = resolvedTheme
  }, [resolvedTheme])

  return <>{children}</>
}
