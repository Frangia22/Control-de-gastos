export type NavIconName =
  | 'HomeIcon'
  | 'IncomesIcon'
  | 'ExpensesIcon'
  | 'BudgetsIcon'
  | 'SavingsIcon'
  | 'ConfigAccountIcon'
  | 'UserIcon'
  | 'UsersIcon'

export interface NavItemConfig {
  id: string
  path: string
  label: string
  icon: NavIconName
  roles: string[]
  bottomBar: boolean
  order: number
}

export interface NavigationConfig {
  schemaVersion: number
  items: NavItemConfig[]
}
