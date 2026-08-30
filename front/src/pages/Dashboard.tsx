import { useEffect, useMemo, useState } from 'react'
import { DashboardCharts } from '../components/dashboard/DashboardCharts'
import { DashboardEmpty } from '../components/dashboard/DashboardEmpty'
import { MonthlySummary } from '../components/dashboard/MonthlySummary'
import { RecentMovements } from '../components/dashboard/RecentMovements'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { useLastMovements } from '../hooks/useMovements'
import { getExpensesByCategory } from '../services/movements'
import { getStoredUserId } from '../storage/uiPreferences'
import { mapDashboardViewModel } from '../utils/mapDashboardViewModel'

function buildHistorySeries (movementsHistory: Array<{ byCurrency?: Record<string, { income?: number; expense?: number }> }>) {
  const ingresosArs: number[] = []
  const egresosArs: number[] = []
  const ingresosUsd: number[] = []
  const egresosUsd: number[] = []

  movementsHistory.forEach((movement) => {
    ingresosArs.push(movement.byCurrency?.ARS?.income || 0)
    egresosArs.push(movement.byCurrency?.ARS?.expense || 0)
    ingresosUsd.push(movement.byCurrency?.USD?.income || 0)
    egresosUsd.push(movement.byCurrency?.USD?.expense || 0)
  })

  return [
    { name: 'Ingresos ARS', data: ingresosArs },
    { name: 'Egresos ARS', data: egresosArs },
    { name: 'Ingresos USD', data: ingresosUsd },
    { name: 'Egresos USD', data: egresosUsd }
  ]
}

export default function Dashboard () {
  const {
    lastIncome,
    lastExpense,
    incomeTotal,
    expenseTotal,
    balance,
    movementsHistory,
    incomePercentage,
    expensePercentage,
    conversionWarning,
    loading,
    error,
    refreshDataDash
  } = useLastMovements()

  const [expensesByCategory, setExpensesByCategory] = useState<Array<{ category?: string; amount?: number }>>([])
  const [categoryLoading, setCategoryLoading] = useState(true)
  const [categoryError, setCategoryError] = useState('')

  const loadCategories = () => {
    const now = new Date()
    setCategoryLoading(true)
    setCategoryError('')
    return getExpensesByCategory(now.getMonth() + 1, now.getFullYear())
      .then(setExpensesByCategory)
      .catch(() => {
        setCategoryError('No se pudieron cargar las categorías de gasto.')
      })
      .finally(() => {
        setCategoryLoading(false)
      })
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const tenantId = getStoredUserId() ?? 0

  const viewModel = useMemo(
    () => mapDashboardViewModel({
      tenantId,
      incomeTotal,
      expenseTotal,
      balance,
      incomePercentage,
      expensePercentage,
      conversionWarning,
      lastIncome,
      lastExpense,
      expensesByCategory
    }),
    [
      tenantId,
      incomeTotal,
      expenseTotal,
      balance,
      incomePercentage,
      expensePercentage,
      conversionWarning,
      lastIncome,
      lastExpense,
      expensesByCategory
    ]
  )

  const historySeries = useMemo(() => buildHistorySeries(movementsHistory), [movementsHistory])

  const handleRetry = () => {
    refreshDataDash()
    loadCategories()
  }

  if (loading || categoryLoading) {
    return (
      <div className='mx-auto w-full max-w-7xl px-4 py-6' aria-busy='true'>
        <LoadingSkeleton lines={8} className='mt-2' />
      </div>
    )
  }

  if (error || categoryError) {
    return (
      <div className='mx-auto w-full max-w-7xl px-4 py-6'>
        <ErrorState message={error || categoryError} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className='mx-auto w-full max-w-7xl overflow-x-hidden py-4'>
      <MonthlySummary periodLabel={viewModel.period.label} summary={viewModel.summary} />
      {viewModel.isEmpty && viewModel.emptyState && (
        <DashboardEmpty emptyState={viewModel.emptyState} />
      )}
      {!viewModel.isEmpty && (
        <>
          <RecentMovements
            incomes={viewModel.recentMovements.incomes}
            expenses={viewModel.recentMovements.expenses}
          />
          <DashboardCharts
            expensesByCategory={expensesByCategory}
            historySeries={historySeries}
          />
        </>
      )}
    </div>
  )
}
