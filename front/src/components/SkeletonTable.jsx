export function SkeletonFilters () {
  return (
    <div className='flex flex-col mx-4 md:mx-auto md:flex-row justify-between mb-2'>
      <div className='mb-2'>
        <div className='h-4 w-16 bg-slate-300 dark:bg-slate-950 rounded my-2' />
        <div className='h-6 w-full md:w-44 bg-slate-300 dark:bg-slate-950 rounded m-auto p-1' />
      </div>
      <div className='mb-2 hidden md:block'>
        <div className='h-4 w-16 bg-slate-300 dark:bg-slate-950 rounded my-2' />
        <div className='h-6 w-44 bg-slate-300 dark:bg-slate-950 rounded m-auto p-1' />
      </div>
    </div>
  )
}
const dataSkeleton = [1, 2, 3, 4, 5]
export function SkeletonTable ({ width, actions, headers }) {
  return (
    <div className={`${width} lg:mx-4 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl`}>
      <div className='h-5 w-32 bg-slate-200 dark:bg-slate-950 rounded m-auto p-1' />
      {actions && <SkeletonFilters />}
      <div>
        <div className='bg-slate-200 dark:bg-slate-900'>
          <div className='grid'>
            {headers.map(item =>
              <div key={Math.random(item, 5)} className='h-4 w-20 bg-slate-300 dark:bg-slate-950 rounded mx-4 my-3' />
            )}
            {actions && <div className='h-4 w-16 bg-slate-300 dark:bg-slate-950 rounded my-3' />}
          </div>
        </div>
        <div>
          {dataSkeleton.map(item =>
            <div key={Math.random(item, 5)} className='grid items-center'>
              {headers.map(item =>
                <div key={Math.random(item, 5)} className='h-4 w-20 bg-slate-300 dark:bg-slate-950 rounded mx-4 my-3' />
              )}
              {actions && <div className='flex justify-evenly'><div className='h-4 w-4 bg-slate-300 dark:bg-slate-950 rounded my-3' /><div className='h-4 w-4 bg-slate-300 dark:bg-slate-950 rounded my-3' /></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export function SkeletonTd ({ headers, actions }) {
  return (
    <div className='grid items-center'>
      {headers.map(item =>
        <div key={Math.random(item, 5)} className='h-4 w-20 bg-slate-300 dark:bg-slate-950 rounded mx-4 my-3' />
      )}
      {actions && <div className='flex justify-evenly'><div className='h-4 w-4 bg-slate-300 dark:bg-slate-950 rounded my-3' /><div className='h-4 w-4 bg-slate-300 dark:bg-slate-950 rounded my-3' /></div>}
    </div>
  )
}
