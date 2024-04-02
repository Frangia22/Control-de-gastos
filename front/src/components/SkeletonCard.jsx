export function SkeletonCard ({ icon }) {
  return (
    <div className='relative rounded-[10px] bg-white dark:bg-slate-800 p-12 lg:p-10'>
      <div className='my-4'>
        <div className='h-3 w-32 bg-slate-300 dark:bg-slate-950 rounded' />
        <div className='absolute left-2/3 lg:left-2/3 lg:top-1/4'>
          {/* <IncomesIcon classIcon='bg-blue-100 rounded-xl lg:rounded-md p-1 w-16 h-16 lg:w-8 lg:h-8' /> */}
          {icon ? <div className='w-14 h-14 bg-slate-300 dark:bg-slate-950 rounded' /> : ''}
        </div>
      </div>
      <div className='h-4 w-12 bg-slate-300 dark:bg-slate-950 rounded pt-2 mb-0' />
    </div>
  )
}
