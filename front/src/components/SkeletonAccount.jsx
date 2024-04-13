export function SkeletonInput () {
  return (
    <div className='relative mb-6 w-full'>
      <div className='h-5 w-20 bg-slate-300 dark:bg-slate-950 rounded mt-2' />
      <div className='h-6 w-full bg-slate-300 dark:bg-slate-950 rounded my-1' />
    </div>
  )
}
export function SkeletonAccount () {
  return (
    <div className='w-full md:w-1/3 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4'>
      <div className='h-7 w-32 bg-slate-300 dark:bg-slate-950 rounded mx-auto mb-0 mt-8 md:mt-2 py-2' />
      <div className='px-2'>
        <SkeletonInput />
        <SkeletonInput />
        <SkeletonInput />
        <SkeletonInput />
        <div className='h-8 w-full bg-slate-300 dark:bg-slate-950 rounded-lg mb-6' />
      </div>
    </div>
  )
}
