interface RowsSkeletonProps {
  rows?: number
  label?: string
  className?: string
  /** Set to false when an ancestor already announces the loading state. */
  announce?: boolean
}

const bar = 'rounded-ft-md bg-ft-surface-muted dark:bg-ft-surface-muted-dark'

/** Placeholder that mirrors a movement row: icon, two text lines and an amount. */
export function RowsSkeleton ({ rows = 5, label = 'Cargando', className = '', announce = true }: RowsSkeletonProps) {
  return (
    <div
      {...(announce ? { role: 'status', 'aria-busy': true, 'aria-label': label } : {})}
      className={`divide-y divide-ft-border dark:divide-ft-border-dark ${announce ? 'motion-safe:animate-pulse' : ''} ${className}`}
    >
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} data-skeleton-row className='flex min-h-touch items-center gap-3 px-4 py-3'>
          <span className={`h-10 w-10 shrink-0 ${bar}`} />
          <span className='flex min-w-0 flex-1 flex-col gap-2'>
            <span className={`h-4 w-2/3 ${bar}`} />
            <span className={`h-3 w-1/3 ${bar}`} />
          </span>
          <span className={`h-4 w-16 shrink-0 ${bar}`} />
        </div>
      ))}
    </div>
  )
}
