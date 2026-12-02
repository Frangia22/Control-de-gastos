import { Link } from 'react-router-dom'
import type { DashboardMovementItem } from '../../types/dashboard'
import { Card } from '../ui/Card'

interface RecentMovementsProps {
  incomes: DashboardMovementItem[]
  expenses: DashboardMovementItem[]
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

function MovementList ({ title, items, type }: { title: string; items: DashboardMovementItem[]; type: 'income' | 'expense' }) {
  return (
    <Card className='flex-1'>
      <div className='mb-3 flex items-center justify-between'>
        <h3 className='text-base font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h3>
        <Link
          to={type === 'income' ? '/income' : '/expense'}
          className='inline-flex min-h-touch items-center text-sm font-medium text-ft-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:text-ft-primary-dark'
        >
          {type === 'income' ? 'Ver ingresos' : 'Ver egresos'}
        </Link>
      </div>
      <ul className='space-y-2'>
        {items.length === 0 && (
          <li className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Sin movimientos recientes.</li>
        )}
        {items.slice(0, 5).map((item) => (
          <li key={`${type}-${item.id}`} className='flex items-center justify-between gap-2 border-b border-ft-border pb-2 last:border-0 dark:border-ft-border-dark'>
            <div className='min-w-0'>
              <p className='truncate font-medium text-ft-text dark:text-ft-text-dark'>{item.detail}</p>
              <p className='text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>{item.date} · {item.wayToPay}</p>
            </div>
            <p className='shrink-0 text-sm font-semibold tabular-nums text-ft-text dark:text-ft-text-dark'>
              {formatAmount(item.amount, item.currencyCode)}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export function RecentMovements ({ incomes, expenses }: RecentMovementsProps) {
  return (
    <section className='mt-8' aria-labelledby='recent-movements-heading'>
      <h2 id='recent-movements-heading' className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
        Últimos movimientos
      </h2>
      <div className='mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2'>
        <MovementList title='Ingresos' items={incomes} type='income' />
        <MovementList title='Egresos' items={expenses} type='expense' />
      </div>
    </section>
  )
}
