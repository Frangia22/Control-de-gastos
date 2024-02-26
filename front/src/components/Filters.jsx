export function Filters () {
  return (
    <div className='flex justify-between mb-2'>
      <div className='relative mb-0'>
        <label htmlFor='HeadlineAct' className='block text-sm font-medium text-slate-950 dark:text-slate-50'> Search </label>
        <input
          type='text'
          id='Search'
          placeholder='21-02-2024'
          className='w-full rounded-md border-gray-200 px-2 py-1 mb-0 shadow-sm sm:text-sm'
        />
        <span className='absolute top-8 end-0 grid w-10 place-content-center place-items-center'>
          <svg
            xmlns='http://www.w3.org/2000/svg'
            fill='none'
            viewBox='0 0 24 24'
            strokeWidth='1.5'
            stroke='currentColor'
            className='h-4 w-4 stroke-slate-950 dark:stroke-slate-50'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              d='M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z'
            />
          </svg>
        </span>
      </div>
      <div>
        <label htmlFor='HeadlineAct' className='block text-sm font-medium text-slate-950 dark:text-slate-50'> Filas </label>
        <select
          name='HeadlineAct'
          id='HeadlineAct'
          className='w-full rounded-lg border-gray-300 text-gray-700 px-2 py-1 sm:text-sm'
        >
          <option value={5}>5</option>
          <option value={15}>15</option>
          <option value={20}>20</option>
        </select>
      </div>

    </div>
  )
}
