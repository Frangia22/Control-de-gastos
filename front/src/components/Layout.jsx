import { Sidebar } from '../partials/Sidebar'
import { MobileTopBar } from '../partials/MobileTopBar'
import { MobileBottomBar } from '../partials/MobileBottomBar'
import { useLocation } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from '../context/useAuth'

export function Layout ({ children }) {
  const { token } = useContext(AuthContext)
  const location = useLocation()

  // Routes where we might want to hide navigation (e.g. login/register)
  const publicRoutes = ['/sign-in', '/sign-up', '/forgot-password', '/']
  const isPublicRoute = publicRoutes.includes(location.pathname) || location.pathname.startsWith('/reset-password')

  if (!token || isPublicRoute) {
    return <main className='min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50'>{children}</main>
  }

  return (
    <div className='flex h-screen text-slate-900 dark:text-slate-50'>
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Top Bar */}
      <MobileTopBar />

      {/* Main Content Area */}
      <main className='flex-1 w-full pt-16 pb-20 lg:pt-0 lg:pb-0'>
        {children}
      </main>

      {/* Mobile Bottom Bar */}
      <MobileBottomBar />
    </div>
  )
}
