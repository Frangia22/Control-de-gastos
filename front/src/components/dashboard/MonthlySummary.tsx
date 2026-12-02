import { Link } from 'react-router-dom'
import type { DashboardSummary } from '../../types/dashboard'

function formatMoney (value: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value)
}

interface SummaryItem {
  label: string
  value: number | null
  delta: number | null
  href?: string
  emptyHint?: string
  warning?: string
}

interface MonthlySummaryProps {
  periodLabel: string
  summary: DashboardSummary
  hasRecentMovements: boolean
  savings: {
    amount: number | null
    warning?: string
  }
}

const cellClass = 'bg-ft-surface px-4 py-4 dark:bg-ft-surface-dark'

function SummaryFigure ({ item }: { item: SummaryItem }) {
  const showDelta = item.delta != null && Number.isFinite(item.delta) && Math.abs(item.delta) >= 0.05
  const body = (
    <>
      <h2 className='text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>{item.label}</h2>
      {item.value == null
        ? <p className='mt-2 text-sm text-ft-text dark:text-ft-text-dark'>{item.emptyHint}</p>
        : (
          <p className='mt-2 text-2xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark'>
            {formatMoney(item.value)}
          </p>
          )}
      {showDelta && (
        <p className='mt-1 text-xs tabular-nums text-ft-text-muted dark:text-ft-text-muted-dark'>
          {item.delta! >= 0 ? '+' : ''}{item.delta!.toFixed(1)}% respecto al mes anterior
        </p>
      )}
      {item.warning && (
        <p className='mt-2 text-xs text-ft-text dark:text-ft-text-dark'>{item.warning}</p>
      )}
    </>
  )

  if (!item.href) {
    return <article className={cellClass}>{body}</article>
  }

  return (
    <Link
      to={item.href}
      className={`${cellClass} block min-h-touch transition-colors hover:bg-ft-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:hover:bg-ft-surface-muted-dark`}
    >
      <article>{body}</article>
    </Link>
  )
}

export function MonthlySummary ({ periodLabel, summary, savings, hasRecentMovements }: MonthlySummaryProps) {
  const monthIsQuiet = summary.incomeTotalArs === 0 && summary.expenseTotalArs === 0 && summary.balanceArs === 0
  const items: SummaryItem[] = [
    {
      label: 'Ingresos',
      value: summary.incomeTotalArs,
      delta: summary.incomeDeltaPercent,
      href: '/income'
    },
    {
      label: 'Egresos',
      value: summary.expenseTotalArs,
      delta: summary.expenseDeltaPercent,
      href: '/expense'
    },
    {
      label: 'Balance',
      value: summary.balanceArs,
      delta: null
    },
    {
      label: 'Ahorros',
      value: savings.amount,
      delta: null,
      href: '/savings',
      emptyHint: 'Ver ahorros',
      warning: savings.warning
    }
  ]

  return (
    <section aria-labelledby='dashboard-summary-heading'>
      <h1 id='dashboard-summary-heading' className='text-balance text-2xl font-semibold tracking-tight text-ft-text dark:text-ft-text-dark'>
        {periodLabel}
      </h1>
      <p className='mt-1 max-w-2xl text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
        Totales del mes, en pesos.
      </p>
      {monthIsQuiet && hasRecentMovements && (
        <p className='mt-1 max-w-2xl text-sm text-ft-text dark:text-ft-text-dark'>
          Los listados de abajo son los últimos registrados, aunque sean de otro mes.
        </p>
      )}
      {summary.conversionWarning && (
        <p className='mt-3 rounded-ft-lg border border-ft-border px-3 py-2 text-sm text-ft-text dark:border-ft-border-dark dark:text-ft-text-dark' role='status'>
          {summary.conversionWarning}
        </p>
      )}
      <div className='mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-ft-xl border border-ft-border bg-ft-border dark:border-ft-border-dark dark:bg-ft-border-dark sm:grid-cols-2 xl:grid-cols-4'>
        {items.map((item) => (
          <SummaryFigure key={item.label} item={item} />
        ))}
      </div>
    </section>
  )
}
