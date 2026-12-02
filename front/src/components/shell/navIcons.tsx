import type { ComponentType, ReactElement, SVGProps } from 'react'
import {
  ArrowTrendingDownIcon as ExpensesOutline,
  ArrowTrendingUpIcon as IncomesOutline,
  BanknotesIcon as SavingsOutline,
  ChartPieIcon as BudgetsOutline,
  Cog6ToothIcon as ConfigOutline,
  HomeIcon as HomeOutline,
  SparklesIcon as SparklesOutline,
  UserIcon as UserOutline,
  UsersIcon as UsersOutline
} from '@heroicons/react/24/outline'
import {
  ArrowTrendingDownIcon as ExpensesSolid,
  ArrowTrendingUpIcon as IncomesSolid,
  BanknotesIcon as SavingsSolid,
  ChartPieIcon as BudgetsSolid,
  Cog6ToothIcon as ConfigSolid,
  HomeIcon as HomeSolid,
  SparklesIcon as SparklesSolid,
  UserIcon as UserSolid,
  UsersIcon as UsersSolid
} from '@heroicons/react/24/solid'
import type { NavIconName } from '../../types/navigation'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const outlineIcons: Record<NavIconName, IconComponent> = {
  HomeIcon: HomeOutline,
  IncomesIcon: IncomesOutline,
  ExpensesIcon: ExpensesOutline,
  BudgetsIcon: BudgetsOutline,
  SavingsIcon: SavingsOutline,
  SparklesIcon: SparklesOutline,
  ConfigAccountIcon: ConfigOutline,
  UserIcon: UserOutline,
  UsersIcon: UsersOutline
}

const solidIcons: Record<NavIconName, IconComponent> = {
  HomeIcon: HomeSolid,
  IncomesIcon: IncomesSolid,
  ExpensesIcon: ExpensesSolid,
  BudgetsIcon: BudgetsSolid,
  SavingsIcon: SavingsSolid,
  SparklesIcon: SparklesSolid,
  ConfigAccountIcon: ConfigSolid,
  UserIcon: UserSolid,
  UsersIcon: UsersSolid
}

export function renderNavIcon (name: NavIconName, active: boolean): ReactElement {
  const Icon = (active ? solidIcons : outlineIcons)[name] ?? HomeOutline
  return <Icon className='w-6 h-6' aria-hidden='true' />
}
