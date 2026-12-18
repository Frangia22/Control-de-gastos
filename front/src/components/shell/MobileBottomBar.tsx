import { useNavigation } from '../../hooks/useNavigation'
import { NavItem } from './NavItem'

export function MobileBottomBar () {
  const { bottomBarItems, isActive } = useNavigation()

  return (
    <nav
      aria-label='Navegación inferior'
      className='mobile-tabs fixed bottom-0 left-0 right-0 z-50 border-t border-ft-border bg-ft-surface dark:border-ft-border-dark dark:bg-ft-surface-dark lg:hidden safe-area-bottom'
    >
      <ul className='flex h-16 w-full items-stretch justify-between px-1 sm:px-2'>
        {bottomBarItems.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            isActive={isActive(item.path)}
            compact
          />
        ))}
      </ul>
    </nav>
  )
}
