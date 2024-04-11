import { SkeletonCard } from './SkeletonCard'
import { SkeletonFilters, SkeletonTable } from './SkeletonTable'

export function SkeletonIncomeExpense () {
  return (
    <main className='flex flex-col w-full'>
      <section className='flex flex-col lg:flex-row items-center justify-between lg:h-full lg:w-3/4 mx-4 lg:mx-auto lg:my-2'>
        <SkeletonCard />
        <SkeletonCard />
      </section>
      <section className='lg:flex w-3/4 mx-auto my-2'>
        <div className='h-8 w-44 rounded-full bg-slate-300 dark:bg-slate-950 py-1 px-6 my-2' />
      </section>
      <section className='hidden lg:flex lg:flex-row justify-around w-full'>
        <SkeletonTable width='w-3/4' actions headers={[1, 2, 3, 4, 5]} />
      </section>
      <section className='flex flex-col gap-4 lg:hidden'>
        <SkeletonListMovements />
      </section>
      <div className='h-20 lg:hidden' />
    </main>
  )
}
const dataSkeleton = [1, 2, 3, 4, 5]
export function SkeletonListMovements () {
  return (
    <div className='mx-4 bg-slate-50 dark:bg-slate-800 rounded-xl'>
      <div className='h-5 w-28 mx-auto my-4 bg-slate-300 dark:bg-slate-950 rounded' />
      <SkeletonFilters />
      <div className='flex flex-col mx-2'>
        {dataSkeleton.map(item =>
          <div key={Math.random(item, 5)} className='grid items-center'>
            <div className='select-none cursor-pointer rounded-md flex flex-1 items-center p-2  transition duration-500 ease-in-out transform hover:-translate-y-1 hover:shadow-lg'>
              <div className='h-14 w-14 bg-slate-300 dark:bg-slate-950 rounded' />
              <div className='flex-1 pl-1 mr-16'>
                <div className='h-5 w-20 my-2 bg-slate-300 dark:bg-slate-950 rounded' />
                <div className='h-5 w-20 bg-slate-300 dark:bg-slate-950 rounded' />
              </div>
              <div className='h-6 w-20 bg-slate-300 dark:bg-slate-950 rounded' />
            </div>
          </div>)}
      </div>
    </div>
  )
}
