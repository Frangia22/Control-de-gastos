import { SkeletonCard } from './skeletons/SkeletonCard'

export function Card({ title, icon, amount, quanty, loading }) {
  return (
    <article
      className='w-full md:basis-[35%] xl:basis-1/5 my-2 hover:animate-background rounded-xl bg-gradient-to-r from-green-300 via-blue-500 to-purple-600 p-0.5 shadow-xl transition hover:bg-[length:400%_400%] hover:shadow-sm hover:[animation-duration:_4s]'
    >
      {loading
        ? <SkeletonCard />
        : (
          <div className='relative rounded-[10px] bg-white dark:bg-slate-800 p-12 lg:p-10'>
            <div>
              <span className='text-base text-gray-900 dark:text-slate-100 font-medium'>{title}</span>
              <span className='absolute left-2/3 lg:left-2/3 lg:top-1/4 hover:animate-pulse'>
                {/* <IncomesIcon classIcon='bg-blue-100 rounded-xl lg:rounded-md p-1 w-16 h-16 lg:w-8 lg:h-8' /> */}
                {icon}
              </span>
            </div>
            <h3 className='pt-2 mb-0 text-2xl lg:text-xl font-bold dark:text-slate-100 text-gray-900'>
              {amount !== undefined && amount !== null
                ? `$ ${amount}`
                : `${quanty}`}
            </h3>
            {/* <div className='mt-2 flex flex-wrap gap-1'>
          <span className='whitespace-nowrap rounded-full bg-purple-100 px-2.5 py-0.5 text-xs text-purple-600'>
            JavaScript
          </span>
        </div> */}
          </div>
        )}
    </article>
  )
}
