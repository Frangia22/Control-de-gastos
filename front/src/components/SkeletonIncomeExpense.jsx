import { SkeletonCard } from './SkeletonCard'
import { SkeletonTable } from './SkeletonTable'

export function SkeletonIncomeExpense () {
  return (
    <main className='flex flex-col w-full'>
      <section className='flex flex-col lg:flex-row items-center justify-between lg:h-full lg:w-3/4 mx-4 lg:mx-auto lg:my-2'>
        <SkeletonCard />
        <SkeletonCard />
      </section>
      <section className='lg:flex w-3/4 mx-auto my-2'>
        <div className='h-5 w-20 rounded-full bg-slate-300 dark:bg-slate-950 py-1 px-6 my-2' />
      </section>
      <section className='hidden lg:flex lg:flex-row justify-around w-full'>
        <SkeletonTable width='w-3/4' actions headers={[1, 2, 3, 4, 5]} />
      </section>
    </main>
  )
}
