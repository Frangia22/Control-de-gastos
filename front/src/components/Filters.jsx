import { SearchIcon } from '../partials/Icons'
import { Dropdown, InputText } from './Input'

const filas = [
  { name: 5, id: 5 },
  { name: 15, id: 15 },
  { name: 25, id: 25 }
]

export function Filters ({ onChange, value }) {
  return (
    <div className='flex justify-between mb-2'>
      <InputText label='Search' inputId='search' className='relative mb-2' placeholder='21-02-2024' icon={<SearchIcon />} />
      <Dropdown optionLabel='Filas' options={filas} className='mb-2' onChange={onChange} value={value} name='rows' />
    </div>
  )
}
