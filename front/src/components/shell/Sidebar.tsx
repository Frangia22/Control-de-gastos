import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/useAuth'
import { useNavigation } from '../../hooks/useNavigation'
import { BurgerIcon, LogoutIcon } from '../../partials/Icons'
import { ItemUser } from '../../partials/ItemLink'
import { NavItem } from './NavItem'

export function Sidebar () {
  const { user, logout } = useContext(AuthContext)
  const [expanded, setExpanded] = useState(false)
  const navigate = useNavigate()
  const { sidebarItems, isActive } = useNavigation()

  const handleLogout = async () => {
    await logout()
    navigate('/sign-in')
  }

  const initialWordUser = user?.username?.[0]?.toUpperCase()

  return (
    <nav
      aria-label='Navegación principal'
      className={`hidden lg:flex lg:fixed lg:z-50 lg:h-screen lg:flex-col lg:border-r lg:border-ft-border lg:bg-ft-surface-muted dark:lg:border-ft-border-dark dark:lg:bg-ft-surface-muted-dark ${expanded ? 'lg:w-48' : 'lg:w-16'}`}
    >
      <ul className='flex flex-1 flex-col gap-1 p-2 list-none'>
        <li className='hidden lg:flex lg:justify-end'>
          <button
            type='button'
            aria-label={expanded ? 'Colapsar menú' : 'Expandir menú'}
            className='min-h-touch min-w-touch rounded-ft-lg p-2 text-ft-text dark:text-ft-text-dark'
            onClick={() => setExpanded((v) => !v)}
          >
            <BurgerIcon />
          </button>
        </li>
        {sidebarItems.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            isActive={isActive(item.path)}
            showLabel={expanded}
          />
        ))}
      </ul>
      <div className='border-t border-ft-border p-2 dark:border-ft-border-dark'>
        <ItemUser sidebar={expanded} username={user?.username} initialWordUser={initialWordUser} />
        <button
          type='button'
          onClick={handleLogout}
          className='mt-2 flex w-full min-h-touch items-center justify-center gap-2 rounded-ft-lg px-3 py-2 text-sm text-ft-danger dark:text-ft-danger-dark'
        >
          <LogoutIcon classIcon='w-5 h-5' />
          {expanded && <span>Cerrar sesión</span>}
        </button>
      </div>
    </nav>
  )
}
