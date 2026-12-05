interface LoadingSkeletonProps {
  className?: string
  lines?: number
}

export function LoadingSkeleton ({ className = '', lines = 3 }: LoadingSkeletonProps) {
  return (
    <div role='status' className={`motion-safe:animate-pulse space-y-3 ${className}`} aria-busy='true' aria-label='Cargando'>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className='h-4 rounded-ft-md bg-ft-surface-muted dark:bg-ft-surface-muted-dark'
          style={{ width: `${100 - index * 12}%` }}
        />
      ))}
    </div>
  )
}
