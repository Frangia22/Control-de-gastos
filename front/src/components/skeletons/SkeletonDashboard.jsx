import { SkeletonCard } from '../SkeletonCard'
import { SkeletonListMovements } from '../SkeletonIncomeExpense'
import { SkeletonTable } from '../SkeletonTable'

export function SkeletonDashboard () {
  return (
    <main className='flex flex-col w-full'>
      <section className='flex flex-col lg:flex-row items-center gap-8 justify-between lg:h-full lg:w-auto mx-4 lg:my-2'>
        <SkeletonCard icon />
        <SkeletonCard icon />
        <SkeletonCard icon />
      </section>
      <section className='hidden lg:flex lg:flex-row'>
        <SkeletonTable width='w-full lg:basis-1/2' headers={[1, 2, 3, 4]} />
        <SkeletonTable width='w-full lg:basis-1/2' headers={[1, 2, 3, 4, 5]} />
      </section>
      <section className='flex flex-col gap-4 lg:hidden'>
        <SkeletonListMovements />
        <SkeletonListMovements />
      </section>
      <div className='h-20 lg:hidden' />
    </main>
  )
}
