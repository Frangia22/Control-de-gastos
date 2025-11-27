import { SkeletonCard } from './skeletons/SkeletonCard'

export function Card ({ title, icon, amount, quanty, loading, percentage }) {
  const isPositive = Number(percentage) > 0
  const isNeutral = Number(percentage) === 0

  // Determine color based on title (context) and sign
  // For Incomes and Balance: Positive is Green (Good), Negative is Red (Bad)
  // For Expenses: Positive is Red (Bad - more expenses), Negative is Green (Good - less expenses)

  let colorClass = 'text-gray-500'
  let bgClass = 'bg-gray-100'
  let arrowIcon = null

  if (!isNeutral) {
    if (title === 'Egresos') {
      // Inverted logic for Expenses
      if (isPositive) {
        colorClass = 'text-red-500'
        bgClass = 'bg-red-100 dark:bg-red-900/30'
        arrowIcon = <svg xmlns='http://www.w3.org/2000/svg' className='h-3 w-3' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' /></svg> // Up arrow
      } else {
        colorClass = 'text-green-500'
        bgClass = 'bg-green-100 dark:bg-green-900/30'
        arrowIcon = <svg xmlns='http://www.w3.org/2000/svg' className='h-3 w-3' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 17h8m0 0V9m0 8l-8-8-4 4-6-6' /></svg> // Down arrow
      }
    } else {
      // Normal logic for Incomes and Balance
      if (isPositive) {
        colorClass = 'text-green-500'
        bgClass = 'bg-green-100 dark:bg-green-900/30'
        arrowIcon = <svg xmlns='http://www.w3.org/2000/svg' className='h-3 w-3' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' /></svg> // Up arrow
      } else {
        colorClass = 'text-red-500'
        bgClass = 'bg-red-100 dark:bg-red-900/30'
        arrowIcon = <svg xmlns='http://www.w3.org/2000/svg' className='h-3 w-3' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 17h8m0 0V9m0 8l-8-8-4 4-6-6' /></svg> // Down arrow
      }
    }
  }

  return (
    <article
      className='w-full flex-1 my-2 hover:animate-background rounded-xl bg-gradient-to-r from-green-300 via-blue-500 to-purple-600 p-0.5 shadow-xl transition hover:bg-[length:400%_400%] hover:shadow-sm hover:[animation-duration:_4s]'
    >
      {loading
        ? <SkeletonCard />
        : (
          <div className='relative rounded-[10px] bg-white dark:bg-slate-800 p-6 lg:p-6 h-full flex flex-col justify-between'>
            <div className='flex justify-between items-start mb-4'>
              <div>
                <span className='text-base text-gray-900 dark:text-slate-100 font-medium'>{title}</span>
                <h3 className='pt-2 mb-0 text-2xl lg:text-3xl font-bold dark:text-slate-100 text-gray-900'>
                  {amount !== undefined && amount !== null
                    ? `$ ${amount}`
                    : `${quanty}`}
                </h3>
              </div>
              {icon && (
                <span className='p-2 rounded-lg bg-slate-100 dark:bg-slate-700'>
                  {icon}
                </span>
              )}
            </div>

            {percentage !== undefined && (
              <div className='flex items-center gap-2 mt-2'>
                <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${colorClass} ${bgClass}`}>
                  {arrowIcon}
                  {Math.abs(percentage)}%
                </span>
                <span className='text-xs text-gray-500 dark:text-slate-400'>
                  vs mes anterior
                </span>
              </div>
            )}
          </div>
          )}
    </article>
  )
}
