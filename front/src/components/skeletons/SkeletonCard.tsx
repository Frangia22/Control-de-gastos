export function SkeletonCard ({ icon }: { icon?: boolean }) {
  return (
    <div className='relative w-full lg:w-auto rounded-ft-xl mt-4 lg:mt-0 bg-ft-surface dark:bg-ft-surface-dark p-12 lg:p-10'>
      <div className='my-4'>
        <div className='h-6 w-32 bg-ft-border dark:bg-ft-border-dark rounded' />
        <div className='absolute left-2/3 lg:left-2/3 lg:top-1/4'>
          {icon ? <div className='w-14 h-14 bg-ft-border dark:bg-ft-border-dark rounded' /> : ''}
        </div>
      </div>
      <div className='h-7 w-12 bg-ft-border dark:bg-ft-border-dark rounded pt-2 mb-0' />
    </div>
  )
}
