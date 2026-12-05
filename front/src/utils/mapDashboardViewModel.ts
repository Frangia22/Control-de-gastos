import type {
  DashboardCategorySlice,
  DashboardMovementItem,
  DashboardViewModel
} from '../types/dashboard'

interface MapDashboardInput {
  tenantId: number
  incomeTotal: number | null
  expenseTotal: number | null
  balance: number | null
  incomePercentage: number | null
  expensePercentage: number | null
  conversionWarning?: string
  lastIncome: unknown
  lastExpense: unknown
  expensesByCategory: Array<{ category?: string; amount?: number }>
}

function asNumber (value: unknown): number {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

function asRows (value: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object' && Array.isArray((value as { dataRow?: unknown }).dataRow)) {
    return (value as { dataRow: Array<Record<string, unknown>> }).dataRow
  }
  return []
}

const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

function paymentStatus (value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value
  if (value === 0 || value === 1) return value === 1
  return undefined
}

function mapMovement (row: Record<string, unknown>): DashboardMovementItem {
  return {
    id: Number(row.id ?? 0),
    detail: String(row.detail ?? ''),
    date: String(row.date ?? '').slice(0, 10),
    amount: Number(row.amount ?? 0),
    currencyCode: String(row.currencyCode ?? 'ARS'),
    wayToPay: String(row['WayToPay.name'] ?? row.wayToPay ?? ''),
    status: paymentStatus(row.status)
  }
}

export function mapDashboardViewModel (input: MapDashboardInput): DashboardViewModel {
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const incomes = asRows(input.lastIncome).map(mapMovement)
  const expenses = asRows(input.lastExpense).map(mapMovement)

  const categoryTotal = input.expensesByCategory.reduce((sum, item) => sum + Number(item.amount ?? 0), 0)
  const expensesByCategory: DashboardCategorySlice[] = input.expensesByCategory.map((item) => {
    const amountArs = Number(item.amount ?? 0)
    return {
      categoryName: String(item.category ?? 'Sin categoría'),
      amountArs,
      percent: categoryTotal > 0 ? (amountArs / categoryTotal) * 100 : 0
    }
  })

  const isEmpty =
    (input.incomeTotal == null || input.incomeTotal === 0) &&
    (input.expenseTotal == null || input.expenseTotal === 0) &&
    incomes.length === 0 &&
    expenses.length === 0

  return {
    tenantId: input.tenantId,
    period: { month, year, label: `${monthNames[month - 1]} ${year}` },
    summary: {
      incomeTotalArs: asNumber(input.incomeTotal),
      expenseTotalArs: asNumber(input.expenseTotal),
      balanceArs: asNumber(input.balance),
      incomeDeltaPercent: asNumber(input.incomePercentage),
      expenseDeltaPercent: asNumber(input.expensePercentage),
      conversionWarning: input.conversionWarning ?? ''
    },
    recentMovements: { incomes, expenses },
    expensesByCategory,
    isEmpty,
    emptyState: isEmpty
      ? {
          title: 'Todavía no hay movimientos este mes',
          description: 'Registrá tu primer gasto o ingreso para ver tu resumen acá.',
          primaryAction: { label: 'Registrar gasto', path: '/expense' }
        }
      : null
  }
}
