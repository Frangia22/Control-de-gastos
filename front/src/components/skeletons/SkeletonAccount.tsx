export function SkeletonInput () {
  return (
    <div className='relative mb-6 w-full'>
      <div className='h-5 w-20 bg-ft-border dark:bg-ft-border-dark rounded mt-2' />
      <div className='h-6 w-full bg-ft-border dark:bg-ft-border-dark rounded my-1' />
    </div>
  )
}
export function SkeletonAccount () {
  return (
    <div role='status' aria-busy='true' aria-label='Cargando cuenta' className='mx-auto w-full max-w-2xl motion-safe:animate-pulse bg-ft-surface dark:bg-ft-surface-dark rounded-ft-xl p-4'>
      <div className='h-7 w-32 bg-ft-border dark:bg-ft-border-dark rounded mx-auto mb-4' />
      <div className='px-2'>
        <SkeletonInput />
        <SkeletonInput />
        <SkeletonInput />
        <SkeletonInput />
        <div className='h-8 w-full bg-ft-border dark:bg-ft-border-dark rounded-lg' />
      </div>
    </div>
  )
}
