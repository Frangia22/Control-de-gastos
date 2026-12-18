import { NavLink } from 'react-router-dom'
import type { NavItemConfig } from '../../types/navigation'
import { renderNavIcon } from './navIcons'

interface NavItemProps {
  item: NavItemConfig
  isActive: boolean
  showLabel?: boolean
  compact?: boolean
  onClick?: () => void
}

export function NavItem ({
  item,
  isActive,
  showLabel = true,
  compact = false,
  onClick
}: NavItemProps) {
  return (
    <li className={compact ? 'min-w-0 flex-1' : 'w-full px-2'}>
      <NavLink
        to={item.path}
        title={showLabel ? undefined : item.label}
        onClick={onClick}
        aria-label={item.label}
        aria-current={isActive ? 'page' : undefined}
        className={`flex min-w-0 items-center justify-center gap-2 rounded-ft-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ft-primary min-h-touch ${
          compact ? 'flex-col px-1 py-1' : 'px-3 py-2.5'
        } ${
          isActive
            ? 'bg-ft-primary/10 text-ft-primary dark:bg-ft-primary-dark/20 dark:text-ft-primary-dark'
            : 'text-ft-text-muted hover:bg-ft-surface-muted dark:text-ft-text-muted-dark dark:hover:bg-ft-surface-muted-dark'
        }`}
      >
        <span className='shrink-0'>{renderNavIcon(item.icon, isActive)}</span>
        {showLabel && (
          <span className={`max-w-full truncate font-medium ${compact ? 'text-[10px] leading-tight sm:text-xs' : 'text-sm'}`}>
            {compact && item.shortLabel ? item.shortLabel : item.label}
          </span>
        )}
      </NavLink>
    </li>
  )
}
