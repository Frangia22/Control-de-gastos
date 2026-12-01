import type { ReactNode } from 'react'
import Filters from './Filters'
import { Card } from './ui/Card'

interface MovementRow extends Record<string, unknown> {
  id: number | string
  detail?: string
  date?: string
  amount?: number | string
}

interface ListMovementsProps {
  title: string
  dataRow?: MovementRow[]
  icon: ReactNode
  bgIcon: string
  onViewDetail: (item: MovementRow) => void
  actions?: boolean
  onSearchChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
  searchValue?: string
}

const moneyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0
})

export function ListMovements ({
  title,
  dataRow = [],
  icon,
  bgIcon,
  onViewDetail,
  actions,
  onSearchChange,
  searchValue
}: ListMovementsProps) {
  return (
    <Card className='overflow-hidden p-0'>
      <div className='border-b border-ft-border px-4 py-3 dark:border-ft-border-dark'>
        <h2 className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
      </div>
      {actions && <Filters onSearchChange={onSearchChange} actions searchValue={searchValue} />}
      <ul className='divide-y divide-ft-border dark:divide-ft-border-dark [&>li]:list-none'>
        {dataRow.length > 0
          ? dataRow.map((item) => (
            <li key={item.id}>
              <button
                type='button'
                className='flex min-h-touch w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-ft-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ft-primary dark:hover:bg-ft-surface-muted-dark'
                onClick={() => onViewDetail(item)}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-ft-lg ${bgIcon}`}>
                  {icon}
                </span>
                <span className='min-w-0 flex-1'>
                  <span className='block truncate text-sm font-medium text-ft-text dark:text-ft-text-dark'>
                    {item.detail || 'Sin detalle'}
                  </span>
                  <span className='mt-0.5 block text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>
                    {item.date?.slice(0, 10) || 'Sin fecha'}
                  </span>
                </span>
                <span className='shrink-0 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>
                  {moneyFormatter.format(Number(item.amount) || 0)}
                </span>
              </button>
            </li>
          ))
          : (
            <li className='px-4 py-8 text-center text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
              No hay registros
            </li>
            )}
      </ul>
    </Card>
  )
}
