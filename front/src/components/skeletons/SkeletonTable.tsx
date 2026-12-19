interface SkeletonProps {
  headers: Array<{ key: string }>
  actions?: boolean
  width?: string
}

export function SkeletonFilters () {
  return (
    <div className='flex flex-col mx-4 md:mx-auto md:flex-row justify-between mb-2'>
      <div className='mb-2'>
        <div className='h-4 w-16 bg-ft-border dark:bg-ft-border-dark rounded my-2' />
        <div className='h-6 w-full md:w-44 bg-ft-border dark:bg-ft-border-dark rounded m-auto p-1' />
      </div>
      <div className='mb-2 hidden md:block'>
        <div className='h-4 w-16 bg-ft-border dark:bg-ft-border-dark rounded my-2' />
        <div className='h-6 w-44 bg-ft-border dark:bg-ft-border-dark rounded m-auto p-1' />
      </div>
    </div>
  )
}
const dataSkeleton = [1, 2, 3, 4, 5]
export function SkeletonTable ({ width, actions, headers }: SkeletonProps) {
  return (
    <div role='status' aria-label='Cargando tabla' aria-busy='true' className={`${width} overflow-hidden motion-safe:animate-pulse bg-ft-surface dark:bg-ft-surface-dark p-2 rounded-xl`}>
      <div className='h-5 w-32 bg-ft-border dark:bg-ft-border-dark rounded m-auto p-1' />
      {actions && <SkeletonFilters />}
      <div>
        <div className='bg-ft-surface-muted dark:bg-ft-surface-muted-dark'>
          <div className='flex justify-between'>
            {headers.map(item =>
              <div key={item.key} className='h-4 w-20 bg-ft-border dark:bg-ft-border-dark rounded mx-4 my-3' />
            )}
            {actions && <div className='h-4 w-16 bg-ft-border dark:bg-ft-border-dark rounded my-3' />}
          </div>
        </div>
        <div>
          {dataSkeleton.map(item =>
            <div key={item} className='flex items-center justify-between'>
              {headers.map(item =>
                <div key={item.key} className='h-4 w-20 bg-ft-border dark:bg-ft-border-dark rounded mx-4 my-3' />
              )}
              {actions && <div className='flex justify-evenly'><div className='h-4 w-4 bg-ft-border dark:bg-ft-border-dark rounded my-3' /><div className='h-4 w-4 bg-ft-border dark:bg-ft-border-dark rounded my-3' /></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export function SkeletonTd ({ headers, actions }: SkeletonProps) {
  return (
    <div className='flex items-center justify-between'>
      {headers.map(item =>
        <div key={item.key} className='h-4 w-20 bg-ft-border dark:bg-ft-border-dark rounded mx-4 my-3' />
      )}
      {actions && <div className='flex justify-evenly'><div className='h-4 w-4 bg-ft-border dark:bg-ft-border-dark rounded my-3' /><div className='h-4 w-4 bg-ft-border dark:bg-ft-border-dark rounded my-3' /></div>}
    </div>
  )
}
