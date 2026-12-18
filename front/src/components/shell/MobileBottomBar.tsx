import { useState } from 'react'
import { EllipsisHorizontalIcon } from '@heroicons/react/24/outline'
import { useNavigation } from '../../hooks/useNavigation'
import { ModalView } from '../Modal'
import { NavItem } from './NavItem'
import './mobile-navigation.css'

const primaryIds = new Set(['dashboard', 'income', 'expense', 'savings'])

export function MobileBottomBar () {
  const { sidebarItems, isActive } = useNavigation()
  const [open, setOpen] = useState(false)
  const primary = sidebarItems.filter(item => primaryIds.has(item.id))
  const more = sidebarItems.filter(item => !primaryIds.has(item.id))

  return (
    <>
      <nav
        aria-label='Navegación inferior'
        className='mobile-tabs fixed bottom-0 left-0 right-0 z-50 border-t lg:hidden safe-area-bottom'
      >
        <ul className='flex h-16 w-full items-stretch'>
          {primary.map(item => (
            <NavItem key={item.id} item={item} isActive={isActive(item.path)} compact />
          ))}
          <li className='min-w-0 flex-1'>
            <button
              type='button'
              aria-haspopup='dialog'
              aria-expanded={open}
              data-active={open || more.some(item => isActive(item.path))}
              onClick={() => setOpen(true)}
              className='flex min-h-touch flex-col items-center justify-center'
            >
              <span><EllipsisHorizontalIcon aria-hidden='true' /></span>
              <span className='text-[10px] font-medium leading-tight sm:text-xs'>Más</span>
            </button>
          </li>
        </ul>
      </nav>
      {open && (
        <ModalView header='Más opciones' open onClose={() => setOpen(false)}>
          <ul className='mobile-destinations'>
            {more.map(item => (
              <NavItem key={item.id} item={item} isActive={isActive(item.path)} onClick={() => setOpen(false)} />
            ))}
          </ul>
        </ModalView>
      )}
    </>
  )
}
