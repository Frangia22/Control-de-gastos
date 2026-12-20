import { ThemeToggle } from './ThemeToggle'
import { FinanceBrand } from './FinanceBrand'
import './mobile-navigation.css'
import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/useAuth'
import { ConfigAccountIcon, LogoutIcon, UserIcon, UsersIcon } from '../../partials/Icons'

export function MobileTopBar () {
  const { user, logout } = useContext(AuthContext)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()
  const initialWordUser = user?.username?.[0]?.toUpperCase()

  const handleLogout = async () => {
    await logout()
    navigate('/sign-in')
  }

  return (
    <header className='mobile-heading fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-ft-border bg-ft-surface px-4 dark:border-ft-border-dark dark:bg-ft-surface-dark lg:hidden'>
      <Link to='/dashboard' className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
        <FinanceBrand />
      </Link>
      <div className='relative flex items-center gap-1'>
        <ThemeToggle />
        <button
          type='button'
          onClick={() => setIsMenuOpen((open) => !open)}
          className='flex min-h-touch min-w-touch items-center justify-center rounded-full bg-ft-primary text-sm font-bold text-white dark:bg-ft-primary-dark'
          aria-label='Menú de usuario'
          aria-expanded={isMenuOpen}
        >
          {initialWordUser}
        </button>
        {isMenuOpen && (
          <div className='absolute right-0 top-12 w-48 rounded-ft-xl border border-ft-border bg-ft-surface p-2 shadow-lg dark:border-ft-border-dark dark:bg-ft-surface-dark'>
            <p className='px-3 py-2 text-sm font-semibold capitalize text-ft-text dark:text-ft-text-dark'>{user?.username}</p>
            <Link to='/account' className='flex min-h-touch items-center gap-2 rounded-ft-lg px-3 text-sm' onClick={() => setIsMenuOpen(false)}>
              <UserIcon fill={undefined} classIcon='w-4 h-4' /> Cuenta
            </Link>
            {user?.rol === 'Admin' && (
              <>
                <Link to='/users' className='flex min-h-touch items-center gap-2 rounded-ft-lg px-3 text-sm' onClick={() => setIsMenuOpen(false)}>
                  <UsersIcon fill={undefined} classIcon='w-4 h-4' /> Usuarios
                </Link>
                <Link to='/config' className='flex min-h-touch items-center gap-2 rounded-ft-lg px-3 text-sm' onClick={() => setIsMenuOpen(false)}>
                  <ConfigAccountIcon fill={undefined} classIcon='w-4 h-4' /> Config
                </Link>
              </>
            )}
            <button type='button' onClick={handleLogout} className='flex w-full min-h-touch items-center gap-2 rounded-ft-lg px-3 text-sm text-ft-danger'>
              <LogoutIcon classIcon='w-4 h-4' /> Salir
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
