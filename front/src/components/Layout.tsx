import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from '../context/useAuth'
import { AppShell } from './shell/AppShell'

interface LayoutProps {
  children: ReactNode
}

export function Layout ({ children }: LayoutProps) {
  const { token } = useContext(AuthContext)
  const location = useLocation()

  const publicRoutes = ['/sign-in', '/sign-up', '/forgot-password', '/']
  const isPublicRoute = publicRoutes.includes(location.pathname) || location.pathname.startsWith('/reset-password')

  if (!token || isPublicRoute) {
    return (
      <main className='min-h-screen bg-ft-surface-muted text-ft-text dark:bg-ft-surface-muted-dark dark:text-ft-text-dark'>
        {children}
      </main>
    )
  }

  return <AppShell>{children}</AppShell>
}
