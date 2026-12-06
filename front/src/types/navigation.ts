export type NavIconName =
  | 'HomeIcon'
  | 'IncomesIcon'
  | 'ExpensesIcon'
  | 'BudgetsIcon'
  | 'SavingsIcon'
  | 'SparklesIcon'
  | 'ConfigAccountIcon'
  | 'UserIcon'
  | 'UsersIcon'

export interface NavItemConfig {
  id: string
  path: string
  label: string
  /** Shorter text for the 7-column bottom bar; the accessible name stays `label`. */
  shortLabel?: string
  icon: NavIconName
  roles: string[]
  bottomBar: boolean
  order: number
}

export interface NavigationConfig {
  schemaVersion: number
  items: NavItemConfig[]
}
