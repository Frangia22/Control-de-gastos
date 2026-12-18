import { useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/useAuth'
import { useNavigation } from '../../hooks/useNavigation'
import { ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from '@heroicons/react/24/outline'
import { LogoutIcon } from '../../partials/Icons'
import './sidebar.css'
import { NavItem } from './NavItem'

const sectionNames = ['Finanzas', 'Personal', 'Administración'] as const

function sectionFor (id: string) {
  if (id === 'users' || id === 'config') return 'Administración'
  if (id === 'account' || id === 'ai-connections') return 'Personal'
  return 'Finanzas'
}

export function Sidebar () {
  const { user, logout } = useContext(AuthContext)
  const [expanded, setExpanded] = useState(true)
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
      data-expanded={expanded}
      className='finance-sidebar hidden lg:flex'
    >
      <div className='sidebar-heading'>
        {expanded && (
          <strong>
            <svg aria-hidden='true' viewBox='0 0 28 28' fill='none'>
              <rect width='28' height='28' rx='8' fill='currentColor' />
              <path d='M8 20V9h13M8 15h9' stroke='var(--paper)' strokeWidth='3' strokeLinecap='round' />
            </svg>
            Finance<span>Tracking</span>
          </strong>
        )}
        <button
          type='button'
          aria-expanded={expanded}
          aria-label={expanded ? 'Colapsar menú' : 'Expandir menú'}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? <ChevronDoubleLeftIcon aria-hidden='true' /> : <ChevronDoubleRightIcon aria-hidden='true' />}
        </button>
      </div>
      <div className='sidebar-groups'>
        {sectionNames.map(name => {
          const items = sidebarItems.filter(item => sectionFor(item.id) === name)
          if (!items.length) return null
          return (
            <div key={name}>
              {expanded && <div className='sidebar-caption' aria-hidden='true'>{name}</div>}
              <ul aria-label={name}>
                {items.map(item => (
                  <NavItem
                    key={item.id}
                    item={item}
                    isActive={isActive(item.path)}
                    showLabel={expanded}
                  />
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      <div className='sidebar-footer'>
        <div className='sidebar-profile'>
          <span>{initialWordUser}</span>
          {expanded && <strong className='truncate'>{user?.username}</strong>}
        </div>
        <button
          type='button'
          aria-label='Cerrar sesión'
          title='Cerrar sesión'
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
