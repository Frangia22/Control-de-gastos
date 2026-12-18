import { Total, TotalVisibility } from '../ui/TotalVisibility'
import { ArrowDownLeftIcon, ArrowUpRightIcon, WalletIcon } from '@heroicons/react/24/outline'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatMoney } from '../../helpers/movementFormat'
import type { DashboardSummary } from '../../types/dashboard'

const formatWholeArs = (value: number) => formatMoney(value, 'ARS', undefined, { whole: true })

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
  pending?: ReactNode
}

const cellClass = 'm-0 flex h-full min-h-touch flex-col justify-center bg-ft-surface px-5 py-4 text-ft-text no-underline shadow-none dark:bg-ft-surface-dark dark:text-ft-text-dark'

function SummaryFigure ({ item }: { item: SummaryItem }) {
  const Icon = item.href === '/income' ? ArrowDownLeftIcon : item.href === '/expense' ? ArrowUpRightIcon : WalletIcon
  const showDelta = item.delta != null && Number.isFinite(item.delta) && Math.abs(item.delta) >= 0.05
  const body = (
    <>
      <h2 className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'><Icon aria-hidden='true' className='metric-icon' />{item.label}</h2>
      {item.value == null
        ? <p className='m-0 mt-1 text-sm text-ft-text dark:text-ft-text-dark'>{item.emptyHint}</p>
        : (
          <p className='m-0 mt-1 text-xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark'>
            <Total>{formatWholeArs(item.value)}</Total>
          </p>
          )}
      {showDelta && (
        <p className='m-0 mt-1 text-xs tabular-nums text-ft-text-muted dark:text-ft-text-muted-dark'>
          {item.delta! >= 0 ? 'subió' : 'bajó'} {Math.abs(item.delta!).toFixed(1)}% respecto al mes anterior
        </p>
      )}
      {item.warning && (
        <p className='m-0 mt-2 text-xs text-ft-text dark:text-ft-text-dark'>{item.warning}</p>
      )}
    </>
  )

  if (!item.href) {
    return <div className={cellClass}>{body}</div>
  }

  return (
    <Link
      to={item.href}
      className={`${cellClass} transition-colors hover:bg-ft-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:hover:bg-ft-surface-muted-dark`}
    >
      {body}
    </Link>
  )
}

export function MonthlySummary ({ periodLabel, summary, savings, hasRecentMovements, pending }: MonthlySummaryProps) {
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
      label: 'Ahorros',
      value: savings.amount,
      delta: null,
      href: '/savings',
      emptyHint: 'Ver ahorros',
      warning: savings.warning
    }
  ]

  return (
    <section className='month-grid' aria-labelledby='dashboard-summary-heading'>
      <header>
        <p className='m-0 text-sm'>{new Date().getHours() < 12 ? 'Buenos días' : new Date().getHours() < 20 ? 'Buenas tardes' : 'Buenas noches'}</p>
        <h1 id='dashboard-summary-heading' className='m-0 mt-4 text-2xl font-semibold tracking-tight text-ft-text dark:text-ft-text-dark'>
          Resumen de {periodLabel}
        </h1>
      </header>
      <div className='net-balance'>
        <div className='flex w-full items-center justify-between'>
          <h2 className='m-0 text-sm font-medium text-white'>Balance</h2>
          <TotalVisibility />
        </div>
        <p className='m-0 mt-1 text-4xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark sm:text-5xl'>
          <Total>{formatWholeArs(summary.balanceArs)}</Total>
        </p>
        <p className='m-0 mt-3 max-w-xl text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Totales del mes, en pesos.
        </p>
        <span className='balance-status'>{summary.balanceArs < 0 ? 'Saldo negativo' : summary.balanceArs > 0 ? 'Saldo positivo' : 'Sin diferencia'}</span>
      </div>
      {pending}
      {monthIsQuiet && hasRecentMovements && (
        <p className='m-0 mt-2 max-w-xl text-sm text-ft-text dark:text-ft-text-dark'>
          Abajo están los últimos movimientos registrados. Cada uno muestra su fecha, aunque no sea de este mes.
        </p>
      )}
      {summary.conversionWarning && (
        <p className='m-0 mt-4 rounded-2xl border border-ft-border px-4 py-3 text-sm text-ft-text dark:border-ft-border-dark dark:text-ft-text-dark' role='status'>
          {summary.conversionWarning}
        </p>
      )}
      <div className='metrics'>
        {items.map((item) => (
          <SummaryFigure key={item.label} item={item} />
        ))}
      </div>
    </section>
  )
}
