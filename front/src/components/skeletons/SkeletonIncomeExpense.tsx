import { RowsSkeleton } from '../ui/RowsSkeleton'

const block = 'rounded-ft-md bg-ft-surface-muted dark:bg-ft-surface-muted-dark'

function SummaryCardSkeleton () {
  return (
    <div className='rounded-ft-xl border border-ft-border bg-ft-surface p-5 dark:border-ft-border-dark dark:bg-ft-surface-dark'>
      <div className={`h-4 w-28 ${block}`} />
      <div className={`mt-4 h-8 w-40 ${block}`} />
      <div className={`mt-3 h-3 w-32 ${block}`} />
    </div>
  )
}

/** Route-level fallback: same skeleton of the page that is about to render (header, totals, list). */
export function SkeletonIncomeExpense () {
  return (
    <div role='status' aria-busy='true' aria-label='Cargando página' className='mx-auto w-full max-w-6xl space-y-6 pb-24 motion-safe:animate-pulse lg:pb-6'>
      <div className='space-y-3'>
        <div className={`h-4 w-24 ${block}`} />
        <div className={`h-8 w-48 ${block}`} />
        <div className={`h-4 w-72 max-w-full ${block}`} />
      </div>
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <SummaryCardSkeleton />
        <SummaryCardSkeleton />
      </div>
      <div className='overflow-hidden rounded-ft-xl border border-ft-border bg-ft-surface dark:border-ft-border-dark dark:bg-ft-surface-dark'>
        <div className='border-b border-ft-border px-4 py-3 dark:border-ft-border-dark'>
          <div className={`h-5 w-28 ${block}`} />
        </div>
        <div className='px-4 pt-4'>
          <div className={`h-11 w-full sm:max-w-md ${block}`} />
        </div>
        <RowsSkeleton rows={5} announce={false} className='mt-4' />
      </div>
    </div>
  )
}
