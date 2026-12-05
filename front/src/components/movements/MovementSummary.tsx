import { LoadingSkeleton } from '../ui/LoadingSkeleton'

interface MovementSummaryProps {
  label: string
  value: string
  helper: string
  count: number
  loading: boolean
}

/** One block for the period: the total is the figure, the movement count a secondary datum. */
export function MovementSummary ({ label, value, helper, count, loading }: MovementSummaryProps) {
  return (
    <section
      aria-label={label}
      className='rounded-ft-xl border border-ft-border bg-ft-surface p-5 dark:border-ft-border-dark dark:bg-ft-surface-dark'
    >
      <p className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>{label}</p>
      {loading
        ? <LoadingSkeleton lines={2} className='mt-3' />
        : (
          <>
            <p className='m-0 mt-2 truncate text-3xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark'>{value}</p>
            <p className='m-0 mt-3 flex items-center justify-between gap-3 border-t border-ft-border pt-3 text-sm text-ft-text-muted dark:border-ft-border-dark dark:text-ft-text-muted-dark'>
              <span>{helper}</span>
              <span className='shrink-0 font-medium tabular-nums text-ft-text dark:text-ft-text-dark'>
                {count} {count === 1 ? 'movimiento' : 'movimientos'}
              </span>
            </p>
          </>
          )}
    </section>
  )
}
