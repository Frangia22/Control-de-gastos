// The page is surface-muted, so bars use the border tone to stay visible in both themes.
const bar = 'rounded-ft-md bg-ft-border dark:bg-ft-border-dark'

export function DashboardSkeleton () {
  return (
    <div aria-busy='true' className='mx-auto w-full max-w-7xl overflow-x-hidden pb-6 motion-safe:animate-pulse before:!content-none'>
      <p className='sr-only'>Cargando resumen</p>
      <div data-slot='balance' className='h-28'>
        <div className={`h-4 w-24 ${bar}`} />
        <div className={`mt-3 h-12 w-48 ${bar}`} />
      </div>
      <div data-slot='pending' className='mt-6 h-32 rounded-2xl border border-ft-border bg-ft-surface dark:border-ft-border-dark dark:bg-ft-surface-dark p-5'>
        <div className={`h-4 w-20 ${bar}`} />
        <div className={`mt-3 h-8 w-40 ${bar}`} />
      </div>
      <div className='mt-8 grid grid-cols-1 overflow-hidden rounded-2xl border border-ft-border dark:border-ft-border-dark sm:grid-cols-3'>
        <div data-slot='summary-cell' className={`h-20 ${bar}`} />
        <div data-slot='summary-cell' className={`h-20 ${bar}`} />
        <div data-slot='summary-cell' className={`h-20 ${bar}`} />
      </div>
      <div className='mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2'>
        <div data-slot='movement-list' className={`h-48 rounded-2xl ${bar}`} />
        <div data-slot='movement-list' className={`h-48 rounded-2xl ${bar}`} />
      </div>
    </div>
  )
}
