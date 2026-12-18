import { Link } from 'react-router-dom'
import { formatMoney } from '../../helpers/movementFormat'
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

const formatAmount = (amount: number, currencyCode: string) => formatMoney(amount, currencyCode, undefined, { whole: true })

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

export function RecentMovements ({ incomes, expenses }: RecentMovementsProps) {
  const items = [
    ...incomes.slice(0, 5).map(item => ({ ...item, type: 'income' })),
    ...expenses.slice(0, 5).map(item => ({ ...item, type: 'expense' }))
  ].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <section className='ledger' aria-labelledby='recent-movements-heading'>
      <h2 id='recent-movements-heading'>Últimos movimientos</h2>
      <ul className='m-0 list-none p-0'>
        {items.length === 0 && <li>Sin movimientos recientes.</li>}
        {items.map(({ type, ...item }) => (
          <li key={type + item.id} className={type}>
            <span aria-hidden='true' className='direction'>{type === 'income' ? '↙' : '↗'}</span>
            <div className='min-w-0'>
              <p className='m-0 font-medium'>{item.detail}</p>
              <p className='m-0 text-xs'>
                <time dateTime={item.date.slice(0, 10)}>{formatItemDate(item.date)}</time>
                {item.wayToPay ? ' · ' + item.wayToPay : ''}
              </p>
              {type === 'expense' && typeof item.status === 'boolean' && <PaymentBadge paid={item.status} />}
            </div>
            <strong>
              <span className='sr-only'>{type === 'income' ? 'Ingreso' : 'Egreso'}</span>
              <span aria-hidden='true'>{type === 'income' ? '+ ' : '− '}</span>
              {formatAmount(item.amount, item.currencyCode)}
            </strong>
          </li>
        ))}
      </ul>
      <footer className='flex flex-wrap justify-between gap-x-4'>
        <Link to='/income'>Ver ingresos</Link>
        <Link to='/expense'>Ver egresos</Link>
      </footer>
    </section>
  )
}
