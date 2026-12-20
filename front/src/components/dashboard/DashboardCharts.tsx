import { useTheme } from '../../theme/useTheme'
import { lazy, Suspense } from 'react'
import ReactApexChart from 'react-apexcharts'
import tokens from '../../design-system/tokens.json'
import { Card } from '../ui/Card'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'

const LazyExpenseCategoryChart = lazy(async () => {
  const module = await import('../ExpenseCategoryChart')
  return { default: module.ExpenseCategoryChart }
})

interface DashboardChartsProps {
  expensesByCategory: Array<{ category?: string; amount?: number }>
  historySeries: Array<{ name: string; data: number[] }>
}

export function DashboardCharts ({ expensesByCategory, historySeries }: DashboardChartsProps) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const colors = isDark ? tokens.chart.paletteDark : tokens.chart.palette

  return (
    <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2' aria-label='Visualizaciones de gastos'>
      <Card>
        <h2 className='mb-2 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>Historial por moneda</h2>
        <ReactApexChart
          type='bar'
          height={280}
          series={historySeries}
          options={{
            chart: { toolbar: { show: false } },
            theme: { mode: resolvedTheme },
            colors,
            dataLabels: { enabled: false },
            legend: { position: 'bottom' },
            xaxis: { categories: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'] }
          }}
        />
      </Card>
      <Suspense fallback={<LoadingSkeleton lines={6} />}>
        <LazyExpenseCategoryChart data={expensesByCategory} />
      </Suspense>
    </section>
  )
}
