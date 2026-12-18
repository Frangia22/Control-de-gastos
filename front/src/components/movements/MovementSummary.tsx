import { Total, TotalVisibility } from '../ui/TotalVisibility'
import { ArrowDownLeftIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'

interface MovementSummaryProps {
  movementType?: 'income' | 'expense'
  label: string
  value: string
  helper: string
  count: number
  loading: boolean
  onRetry?: () => void
}

/** One block for the period: the total is the figure, the movement count a secondary datum. */
export function MovementSummary ({ movementType, label, value, helper, count, loading, onRetry }: MovementSummaryProps) {
  const Direction = movementType === 'income' ? ArrowDownLeftIcon : ArrowUpRightIcon
  return (
    <section
      aria-label={label}
      className='movement-summary rounded-ft-xl border border-ft-border bg-ft-surface p-5 dark:border-ft-border-dark dark:bg-ft-surface-dark'
    >
      <div className='flex items-center justify-between text-white'>
        <p className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>
          {movementType && <Direction aria-hidden='true' className='movement-direction' />}
          {label}
        </p>
        <TotalVisibility />
      </div>
      {loading
        ? <LoadingSkeleton lines={2} className='mt-3' />
        : (
          <>
            <p className='m-0 mt-2 break-words text-3xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark'>{value === '—' ? value : <Total>{value}</Total>}</p>
            <p className='m-0 mt-3 flex items-center justify-between gap-3 border-t border-ft-border pt-3 text-sm text-ft-text-muted dark:border-ft-border-dark dark:text-ft-text-muted-dark'>
              <span>{helper}</span>
              {onRetry
                ? (
                  <button
                    type='button'
                    onClick={onRetry}
                    aria-label='Reintentar total'
                    className='min-h-touch shrink-0 rounded-ft-lg px-3 font-semibold text-ft-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:text-ft-primary-dark'
                  >
                    Reintentar
                  </button>
                  )
                : (
                  <span className='shrink-0 font-medium tabular-nums text-ft-text dark:text-ft-text-dark'>
                    {count} {count === 1 ? 'movimiento' : 'movimientos'}
                  </span>
                  )}
            </p>
          </>
          )}
    </section>
  )
}
