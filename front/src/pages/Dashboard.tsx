import { useEffect, useState } from 'react'
import { DashboardEmpty } from '../components/dashboard/DashboardEmpty'
import { MonthlySummary } from '../components/dashboard/MonthlySummary'
import { RecentMovements } from '../components/dashboard/RecentMovements'
import { ExpenseCategoryChart } from '../components/ExpenseCategoryChart'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { useDashboardPreferences } from '../hooks/useDashboardPreferences'
import { useLastMovements } from '../hooks/useMovements'
import { getExpensesByCategory } from '../services/movements'
import { mapDashboardViewModel } from '../utils/mapDashboardViewModel'

function categoryRows (data: unknown): Array<{ category?: string; amount?: number }> {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object' && Array.isArray((data as { data?: unknown }).data)) {
    return (data as { data: Array<{ category?: string; amount?: number }> }).data
  }
  return []
}

export default function Dashboard () {
  const {
    lastIncome,
    lastExpense,
    incomeTotal,
    expenseTotal,
    balance,
    incomePercentage,
    expensePercentage,
    conversionWarning,
    ready
  } = useLastMovements()
  const {
    showSavingsTotal,
    savingsTotalArs,
    conversionWarning: savingsConversionWarning
  } = useDashboardPreferences()

  const [expensesByCategory, setExpensesByCategory] = useState<unknown>([])

  useEffect(() => {
    const now = new Date()
    getExpensesByCategory(now.getMonth() + 1, now.getFullYear())
      .then(setExpensesByCategory)
      .catch(() => setExpensesByCategory([]))
  }, [])

  const categories = categoryRows(expensesByCategory)

  const viewModel = mapDashboardViewModel({
    tenantId: Number(window.localStorage.getItem('idUser') || 0),
    incomeTotal,
    expenseTotal,
    balance,
    incomePercentage,
    expensePercentage,
    conversionWarning,
    lastIncome,
    lastExpense,
    expensesByCategory: categories
  })

  const showDetails = ready && !viewModel.isEmpty

  return (
    <div className='mx-auto w-full max-w-7xl overflow-x-hidden pb-6'>
      <MonthlySummary
        periodLabel={viewModel.period.label}
        summary={viewModel.summary}
        hasRecentMovements={viewModel.recentMovements.incomes.length + viewModel.recentMovements.expenses.length > 0}
        savings={{
          amount: showSavingsTotal ? savingsTotalArs : null,
          warning: showSavingsTotal ? savingsConversionWarning : ''
        }}
      />

      {!ready && <LoadingSkeleton className='mt-6' lines={4} />}

      {ready && viewModel.isEmpty && viewModel.emptyState && (
        <DashboardEmpty emptyState={viewModel.emptyState} />
      )}

      {showDetails && categories.length > 0 && (
        <div className='mt-10'>
          <ExpenseCategoryChart data={categories} />
        </div>
      )}

      {showDetails && (
        <RecentMovements
          incomes={viewModel.recentMovements.incomes}
          expenses={viewModel.recentMovements.expenses}
        />
      )}
    </div>
  )
}
