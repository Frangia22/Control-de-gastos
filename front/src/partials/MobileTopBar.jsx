import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/useAuth'
import { ConfigAccountIcon, LogoutIcon, UserIcon, UsersIcon } from './Icons'

export function MobileTopBar () {
  const { user, logout } = useContext(AuthContext)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/sign-in')
  }

  const initialWordUser = user?.username && user.username[0].toUpperCase()

  return (
    <nav className='fixed top-0 left-0 right-0 z-50 h-16 bg-white dark:bg-gray-900 shadow-md flex items-center justify-between px-4 lg:hidden'>
      {/* Logo / App Name */}
      <Link to='/dashboard' className='text-xl font-bold bg-gradient-to-tr animate-background from-green-300 via-blue-500 to-purple-600 bg-clip-text text-transparent'>
          <span className='font-bold text-slate-50 text-xl tracking-tight'>
            Finance<span className='text-green-400'>Tracking</span>
          </span>
      </Link>

      {/* User Avatar & Dropdown */}
      <div className='relative'>
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className='flex items-center justify-center size-10 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-500 shadow-lg text-white font-bold transition-transform active:scale-95 mb-0'
          aria-label='User menu'
          aria-expanded={isMenuOpen}
        >
          {initialWordUser}
        </button>

        {/* Dropdown Menu */}
        {isMenuOpen && (
          <div className='absolute right-0 top-12 w-48 flex flex-col gap-4 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 p-2 overflow-hidden animate-in fade-in slide-in-from-top-2'>
            <div className='px-4 py-2 border-b border-gray-100 dark:border-gray-700'>
              <p className='text-sm font-semibold truncate text-gray-900 dark:text-gray-100 capitalize my-1'>{user?.username}</p>
              <p className='text-xs text-gray-500 dark:text-gray-400 capitalize my-1'>{user?.rol}</p>
            </div>

            <Link to='/account' onClick={() => setIsMenuOpen(false)} className='w-full mx-auto flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'>
              <UserIcon classIcon='size-4' /> Cuenta
            </Link>

            {user?.rol === 'Admin' && (
              <>
                <Link to='/users' onClick={() => setIsMenuOpen(false)} className='flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'>
                  <UsersIcon classIcon='size-4' /> Usuarios
                </Link>
                <Link to='/config' onClick={() => setIsMenuOpen(false)} className='flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'>
                  <ConfigAccountIcon classIcon='size-4' /> Config
                </Link>
              </>
            )}

            <button onClick={handleLogout} className='w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500/90 hover:text-red-600 font-semibold bg-transparent mb-0'>
              <LogoutIcon classIcon='size-4' /> Logout
            </button>
          </div>
        )}
      </div>

      {/* Backdrop to close menu */}
      {isMenuOpen && (
        <div
          className='fixed inset-0 z-[-1]'
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </nav>
  )
}
