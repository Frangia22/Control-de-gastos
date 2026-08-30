import type { ReactElement } from 'react'
import type { NavIconName } from '../../types/navigation'
import {
  HomeIcon,
  IncomesIcon,
  ExpensesIcon,
  BudgetsIcon,
  SavingsIcon,
  ConfigAccountIcon,
  UserIcon,
  UsersIcon
} from '../../partials/Icons'

const iconClass = 'w-6 h-6 stroke-current'

export function renderNavIcon (name: NavIconName, active: boolean): ReactElement {
  const fill = active ? 'fill-current' : 'fill-none'
  switch (name) {
    case 'HomeIcon':
      return <HomeIcon classIcon={iconClass} fill={fill} />
    case 'IncomesIcon':
      return <IncomesIcon classIcon={iconClass} fill={fill} />
    case 'ExpensesIcon':
      return <ExpensesIcon classIcon={iconClass} fill={fill} />
    case 'BudgetsIcon':
      return <BudgetsIcon classIcon={iconClass} fill={fill} />
    case 'SavingsIcon':
      return <SavingsIcon classIcon={iconClass} fill={fill} />
    case 'ConfigAccountIcon':
      return <ConfigAccountIcon classIcon={iconClass} fill={fill} />
    case 'UserIcon':
      return <UserIcon classIcon={iconClass} fill={fill} />
    case 'UsersIcon':
      return <UsersIcon classIcon={iconClass} fill={fill} />
    default:
      return <HomeIcon classIcon={iconClass} fill={fill} />
  }
}
