import type { EmptyStateAction } from './emptyState'

export interface DashboardPeriod {
  month: number
  year: number
  label: string
}

export interface DashboardSummary {
  incomeTotalArs: number
  expenseTotalArs: number
  balanceArs: number
  incomeDeltaPercent: number
  expenseDeltaPercent: number
  conversionWarning: string
}

export interface PendingExpenseItem {
  id: number
  date: string
  detail: string
  amount: number
  currencyCode: string
  status: boolean
}

export interface PendingSummary {
  count: number
  totalArs: number | null
  oldestDate: string | null
  overdueCount: number
  conversionStatus: 'ok' | 'unavailable'
}

export interface PendingExpensesData {
  items: PendingExpenseItem[]
  summary: PendingSummary
}

export interface DashboardMovementItem {
  id: number
  detail: string
  date: string
  amount: number
  currencyCode: string
  wayToPay: string
  status?: boolean
}

export interface DashboardCategorySlice {
  categoryName: string
  amountArs: number
  percent: number
}

export interface DashboardEmptyState {
  title: string
  description: string
  primaryAction: EmptyStateAction
}

export interface DashboardViewModel {
  tenantId: number
  period: DashboardPeriod
  summary: DashboardSummary
  recentMovements: {
    incomes: DashboardMovementItem[]
    expenses: DashboardMovementItem[]
  }
  expensesByCategory: DashboardCategorySlice[]
  isEmpty: boolean
  emptyState: DashboardEmptyState | null
}
