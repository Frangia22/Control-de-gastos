import { Link } from 'react-router-dom'
import type { DashboardMovementItem } from '../../types/dashboard'
import { Card } from '../ui/Card'

interface RecentMovementsProps {
  incomes: DashboardMovementItem[]
  expenses: DashboardMovementItem[]
}

function MovementList ({ title, items, type }: { title: string; items: DashboardMovementItem[]; type: 'income' | 'expense' }) {
  return (
    <Card className='flex-1'>
      <div className='mb-3 flex items-center justify-between'>
        <h2 className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
        <Link to={type === 'income' ? '/income' : '/expense'} className='text-sm text-ft-primary dark:text-ft-primary-dark'>
          Ver todos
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
            <p className='shrink-0 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>
              {item.amount.toLocaleString('es-AR')} {item.currencyCode}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export function RecentMovements ({ incomes, expenses }: RecentMovementsProps) {
  return (
    <section className='mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2' aria-label='Movimientos recientes'>
      <MovementList title='Últimos ingresos' items={incomes} type='income' />
      <MovementList title='Últimos egresos' items={expenses} type='expense' />
    </section>
  )
}
