import type { ReactNode } from 'react'
import { formatMoney } from '../../helpers/movementFormat'
import { Card } from '../ui/Card'

interface SummaryCardProps {
  title: string
  amount: number | null
  percentage?: number | null
  icon: ReactNode
  tone: 'success' | 'danger' | 'primary' | 'violet'
}

const toneClasses = {
  success: 'bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300',
  danger: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  primary: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
  violet: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
}

const formatWholeArs = (value: number) => formatMoney(value, 'ARS', undefined, { whole: true })

export function SummaryCard ({ title, amount, percentage, icon, tone }: SummaryCardProps) {
  const hasPercentage = percentage != null
  const isPositive = Number(percentage) >= 0

  return (
    <Card className='relative overflow-hidden p-5'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <p className='text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>{title}</p>
          <p className='mt-2 truncate text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark'>
            {amount == null ? 'Sin datos' : formatWholeArs(amount)}
          </p>
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-ft-lg ${toneClasses[tone]}`}>
          {icon}
        </span>
      </div>

      {hasPercentage && (
        <div className='mt-4 flex items-center gap-2 border-t border-ft-border pt-3 text-xs dark:border-ft-border-dark'>
          <span className={`font-semibold ${isPositive ? 'text-ft-success dark:text-ft-success-dark' : 'text-ft-danger dark:text-ft-danger-dark'}`}>
            {isPositive ? '↗' : '↘'} {Math.abs(Number(percentage)).toFixed(1)}%
          </span>
          <span className='text-ft-text-muted dark:text-ft-text-muted-dark'>vs. mes anterior</span>
        </div>
      )}
    </Card>
  )
}
