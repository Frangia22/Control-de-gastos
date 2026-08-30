import type { DashboardSummary } from '../../types/dashboard'
import { Card } from '../ui/Card'

function formatMoney (value: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value)
}

interface MonthlySummaryProps {
  periodLabel: string
  summary: DashboardSummary
}

export function MonthlySummary ({ periodLabel, summary }: MonthlySummaryProps) {
  const items = [
    { label: 'Ingresos', value: summary.incomeTotalArs, delta: summary.incomeDeltaPercent, tone: 'text-ft-success dark:text-ft-success-dark' },
    { label: 'Egresos', value: summary.expenseTotalArs, delta: summary.expenseDeltaPercent, tone: 'text-ft-danger dark:text-ft-danger-dark' },
    { label: 'Balance', value: summary.balanceArs, delta: null, tone: 'text-ft-primary dark:text-ft-primary-dark' }
  ]

  return (
    <section aria-labelledby='dashboard-summary-heading'>
      <h1 id='dashboard-summary-heading' className='text-2xl font-bold text-ft-text dark:text-ft-text-dark'>
        Resumen — {periodLabel}
      </h1>
      {summary.conversionWarning && (
        <p className='mt-2 rounded-ft-lg bg-ft-warning/20 px-3 py-2 text-sm text-ft-text dark:text-ft-text-dark' role='status'>
          {summary.conversionWarning}
        </p>
      )}
      <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3'>
        {items.map((item) => (
          <Card key={item.label} className='p-4'>
            <p className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{item.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${item.tone}`}>{formatMoney(item.value)}</p>
            {item.delta != null && (
              <p className='mt-1 text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>
                {item.delta >= 0 ? '+' : ''}{item.delta.toFixed(1)}% vs mes anterior
              </p>
            )}
          </Card>
        ))}
      </div>
    </section>
  )
}
