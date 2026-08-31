import type { ReactNode } from 'react'
import { Card } from '../ui/Card'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'

interface MovementSummaryCardProps {
  label: string
  value: string
  helper: string
  icon: ReactNode
  loading: boolean
  tone: 'success' | 'danger'
}

const toneClasses = {
  success: 'bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300',
  danger: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
}

export function MovementSummaryCard ({
  label,
  value,
  helper,
  icon,
  loading,
  tone
}: MovementSummaryCardProps) {
  return (
    <Card className='p-5'>
      {loading
        ? <LoadingSkeleton lines={2} />
        : (
          <div className='flex items-start justify-between gap-4'>
            <div className='min-w-0'>
              <p className='text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>{label}</p>
              <p className='mt-2 truncate text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark'>{value}</p>
              <p className='mt-1 text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>{helper}</p>
            </div>
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-ft-lg ${toneClasses[tone]}`}>
              {icon}
            </span>
          </div>
          )}
    </Card>
  )
}
