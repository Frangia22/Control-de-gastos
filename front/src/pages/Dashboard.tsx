import '../components/dashboard/dashboard.css'
import { useCallback, useEffect, useState } from 'react'
import { DashboardEmpty } from '../components/dashboard/DashboardEmpty'
import { MonthlySummary } from '../components/dashboard/MonthlySummary'
import { PendingExpenses } from '../components/dashboard/PendingExpenses'
import { RecentMovements } from '../components/dashboard/RecentMovements'
import { ExpenseCategoryChart } from '../components/ExpenseCategoryChart'
import { DashboardSkeleton } from '../components/dashboard/DashboardSkeleton'
import { useDashboardPreferences } from '../hooks/useDashboardPreferences'
import { usePendingExpenses } from '../hooks/usePendingExpenses'
import { ErrorState } from '../components/ui/ErrorState'
import { PageContainer } from '../components/ui/PageLayout'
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
  const pendingExpenses = usePendingExpenses()
  const {
    showSavingsTotal,
    savingsTotalArs,
    conversionWarning: savingsConversionWarning
  } = useDashboardPreferences()

  const [expensesByCategory, setExpensesByCategory] = useState<unknown>([])

  const [categoriesFailed, setCategoriesFailed] = useState(false)

  const loadCategories = useCallback(() => {
    const now = new Date()
    setCategoriesFailed(false)
    getExpensesByCategory(now.getMonth() + 1, now.getFullYear())
      .then(setExpensesByCategory)
      .catch(() => {
        setExpensesByCategory([])
        setCategoriesFailed(true)
      })
  }, [])

  useEffect(() => { loadCategories() }, [loadCategories])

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

  if (!ready) return <DashboardSkeleton />

  return (
    <PageContainer width='7xl' flow={false}>
      <div className='finance-overview'>
        <MonthlySummary
          periodLabel={viewModel.period.label}
          summary={viewModel.summary}
          hasRecentMovements={viewModel.recentMovements.incomes.length + viewModel.recentMovements.expenses.length > 0}
          savings={{
            amount: showSavingsTotal ? savingsTotalArs : null,
            warning: showSavingsTotal ? savingsConversionWarning : ''
          }}
          pending={(
            <PendingExpenses
              data={pendingExpenses.data}
              error={pendingExpenses.error}
              onRetry={pendingExpenses.retry}
            />
          )}
        />

        {viewModel.isEmpty && viewModel.emptyState && (
          <DashboardEmpty emptyState={viewModel.emptyState} />
        )}

        <div className='activity-grid'>
        {showDetails && categoriesFailed && (
          <div className='category-panel'>
            <ErrorState message='No se pudieron cargar los gastos por categoría.' onRetry={loadCategories} />
          </div>
        )}

        {showDetails && categories.length > 0 && (
          <div className='category-panel'>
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
      </div>
    </PageContainer>
  )
}
