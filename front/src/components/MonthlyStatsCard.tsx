import { Card } from './ui/Card'

interface CategoryRankingItem {
  categoryName: string
  totalAmount: number | string
}

interface MonthlyStats {
  topCategory: CategoryRankingItem
  topDay: {
    date?: string
    totalAmount: number | string
  }
  savingsPercentage: number | string
  categoryRanking: CategoryRankingItem[]
}

interface MonthlyStatsCardProps {
  stats: MonthlyStats | null
}

const moneyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0
})

export function MonthlyStatsCard ({ stats }: MonthlyStatsCardProps) {
  if (!stats) {
    return (
      <Card className='p-5 md:p-6'>
        <div className='h-5 w-44 animate-pulse rounded bg-ft-surface-muted dark:bg-ft-surface-muted-dark' />
        <div className='mt-5 grid gap-3 sm:grid-cols-3'>
          {[0, 1, 2].map((item) => (
            <div key={item} className='h-24 animate-pulse rounded-ft-lg bg-ft-surface-muted dark:bg-ft-surface-muted-dark' />
          ))}
        </div>
      </Card>
    )
  }

  const { topCategory, topDay, savingsPercentage, categoryRanking } = stats
  const maxAmount = Math.max(0, ...categoryRanking.map((category) => Number(category.totalAmount)))
  const savings = Number(savingsPercentage)
  const topDayLabel = topDay.date
    ? new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short' }).format(new Date(topDay.date))
    : 'Sin datos'

  const highlights = [
    {
      label: 'Categoría principal',
      value: topCategory.categoryName || 'Sin datos',
      detail: moneyFormatter.format(Number(topCategory.totalAmount) || 0),
      accent: 'bg-red-500'
    },
    {
      label: 'Día con más gastos',
      value: topDayLabel,
      detail: moneyFormatter.format(Number(topDay.totalAmount) || 0),
      accent: 'bg-amber-500'
    },
    {
      label: 'Tasa de ahorro',
      value: `${Number.isFinite(savings) ? savings.toFixed(1) : '0.0'}%`,
      detail: 'del total de ingresos',
      accent: savings >= 0 ? 'bg-green-500' : 'bg-red-500'
    }
  ]

  return (
    <Card className='p-5 md:p-6'>
      <div>
        <h2 className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>Estadísticas del mes</h2>
        <p className='mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Indicadores que resumen tu actividad reciente.</p>
      </div>

      <div className='mt-5 grid gap-3 sm:grid-cols-3'>
        {highlights.map((item) => (
          <div key={item.label} className='rounded-ft-lg border border-ft-border bg-ft-surface-muted/60 p-4 dark:border-ft-border-dark dark:bg-ft-surface-muted-dark/50'>
            <div className='flex items-center gap-2'>
              <span className={`h-2 w-2 rounded-full ${item.accent}`} aria-hidden='true' />
              <p className='text-xs font-semibold uppercase tracking-wide text-ft-text-muted dark:text-ft-text-muted-dark'>{item.label}</p>
            </div>
            <p className='mt-3 truncate text-lg font-bold text-ft-text dark:text-ft-text-dark'>{item.value}</p>
            <p className='mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{item.detail}</p>
          </div>
        ))}
      </div>

      <div className='mt-6 border-t border-ft-border pt-5 dark:border-ft-border-dark'>
        <h3 className='text-sm font-semibold text-ft-text dark:text-ft-text-dark'>Distribución por categoría</h3>
        {categoryRanking.length > 0
          ? (
            <ol className='mt-4 grid gap-x-6 gap-y-4 md:grid-cols-2'>
              {categoryRanking.map((category, index) => {
                const amount = Number(category.totalAmount)
                const percentage = maxAmount > 0 ? Math.min((amount / maxAmount) * 100, 100) : 0
                return (
                  <li key={`${category.categoryName}-${index}`}>
                    <div className='mb-2 flex items-center justify-between gap-3 text-sm'>
                      <span className='truncate font-medium text-ft-text dark:text-ft-text-dark'>{index + 1}. {category.categoryName}</span>
                      <span className='shrink-0 text-ft-text-muted dark:text-ft-text-muted-dark'>{moneyFormatter.format(amount)}</span>
                    </div>
                    <div className='h-1.5 overflow-hidden rounded-full bg-ft-surface-muted dark:bg-ft-surface-muted-dark'>
                      <div className='h-full rounded-full bg-ft-primary dark:bg-ft-primary-dark' style={{ width: `${percentage}%` }} />
                    </div>
                  </li>
                )
              })}
            </ol>
            )
          : <p className='mt-3 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>No hay datos disponibles.</p>}
      </div>
    </Card>
  )
}
