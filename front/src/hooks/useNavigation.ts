import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from '../context/useAuth'
import { navigationConfig } from '../config/navigation'
import type { NavItemConfig } from '../types/navigation'

export function filterNavItems (
  items: NavItemConfig[],
  userRol: string | null | undefined,
  options: { bottomBarOnly?: boolean } = {}
): NavItemConfig[] {
  return items
    .filter((item) => (options.bottomBarOnly ? item.bottomBar : true))
    .filter((item) => item.roles.includes('*') || (userRol != null && item.roles.includes(userRol)))
    .sort((a, b) => a.order - b.order)
}

export function useNavigation () {
  const { user } = useContext(AuthContext)
  const location = useLocation()
  const userRol = user?.rol ?? null

  const sidebarItems = useMemo(
    () => filterNavItems(navigationConfig.items, userRol),
    [userRol]
  )

  const bottomBarItems = useMemo(
    () => filterNavItems(navigationConfig.items, userRol, { bottomBarOnly: true }),
    [userRol]
  )

  const isActive = (path: string) => {
    if (path === '/dashboard') return location.pathname === path
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return { sidebarItems, bottomBarItems, isActive, pathname: location.pathname }
}
