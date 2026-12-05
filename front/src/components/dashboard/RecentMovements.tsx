import { Link } from 'react-router-dom'
import type { DashboardMovementItem } from '../../types/dashboard'
interface RecentMovementsProps {
  incomes: DashboardMovementItem[]
  expenses: DashboardMovementItem[]
}

function formatItemDate (iso: string) {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(year, month - 1, day))
}

function formatAmount (amount: number, currencyCode: string) {
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: currencyCode || 'ARS',
      maximumFractionDigits: currencyCode === 'ARS' ? 0 : 2
    }).format(amount)
  } catch {
    return `${amount.toLocaleString('es-AR')} ${currencyCode}`
  }
}

function PaymentBadge ({ paid }: { paid: boolean }) {
  const label = paid ? 'Pagado' : 'Por pagar'
  const tone = paid
    ? 'bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100'
    : 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100'
  return (
    <span className={`mt-1 inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${tone}`}>
      {label}
    </span>
  )
}

function MovementList ({ title, items, type }: { title: string; items: DashboardMovementItem[]; type: 'income' | 'expense' }) {
  return (
    <div className='bg-ft-surface px-5 py-4 dark:bg-ft-surface-dark'>
      <div className='flex items-center justify-between gap-3'>
        <h3 className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>{title}</h3>
        <Link
          to={type === 'income' ? '/income' : '/expense'}
          className='inline-flex min-h-touch items-center text-sm font-medium text-ft-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:text-ft-primary-dark'
        >
          {type === 'income' ? 'Ver ingresos' : 'Ver egresos'}
        </Link>
      </div>
      <ul className='m-0 mt-1 list-none p-0'>
        {items.length === 0 && (
          <li className='py-3 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Sin movimientos recientes.</li>
        )}
        {items.slice(0, 5).map((item) => (
          <li key={`${type}-${item.id}`} className='flex items-center justify-between gap-4 border-b border-ft-border py-3 last:border-0 dark:border-ft-border-dark'>
            <div className='min-w-0'>
              <p className='m-0 truncate text-sm font-medium text-ft-text dark:text-ft-text-dark'>{item.detail}</p>
              <p className='m-0 mt-0.5 text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>
                <time dateTime={item.date.slice(0, 10)}>{formatItemDate(item.date)}</time>
                {item.wayToPay ? ` · ${item.wayToPay}` : ''}
              </p>
              {type === 'expense' && typeof item.status === 'boolean' && <PaymentBadge paid={item.status} />}
            </div>
            <p className='m-0 shrink-0 text-sm tabular-nums text-ft-text dark:text-ft-text-dark'>
              {formatAmount(item.amount, item.currencyCode)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RecentMovements ({ incomes, expenses }: RecentMovementsProps) {
  return (
    <section className='mt-10' aria-labelledby='recent-movements-heading'>
      <h2 id='recent-movements-heading' className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>
        Últimos movimientos
      </h2>
      <div className='mt-3 grid grid-cols-1 divide-y divide-ft-border overflow-hidden rounded-2xl border border-ft-border bg-ft-surface dark:divide-ft-border-dark dark:border-ft-border-dark dark:bg-ft-surface-dark lg:grid-cols-2 lg:divide-x lg:divide-y-0'>
        <MovementList title='Ingresos' items={incomes} type='income' />
        <MovementList title='Egresos' items={expenses} type='expense' />
      </div>
    </section>
  )
}
