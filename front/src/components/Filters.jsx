import { SearchIcon } from '../partials/Icons'
import { InputText } from './Input'

export function Filters () {
  return (
    <div className='flex justify-between mb-2'>
      <InputText label='Search' inputId='search' placeholder='21-02-2024' icon={<SearchIcon />} />
      <div>
        <label htmlFor='HeadlineAct' className='block text-sm font-medium text-slate-950 dark:text-slate-50'> Filas </label>
        <select
          name='HeadlineAct'
          id='HeadlineAct'
          className='w-full rounded-lg border-gray-300 text-slate-950 dark:text-slate-50 px-2 py-1 sm:text-sm'
        >
          <option value={5}>5</option>
          <option value={15}>15</option>
          <option value={20}>20</option>
        </select>
      </div>

    </div>
  )
}
