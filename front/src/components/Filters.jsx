import { SearchIcon } from '../partials/Icons'
import { Dropdown, InputText } from './Input'

const filas = [
  { name: 5, id: 5 },
  { name: 15, id: 15 },
  { name: 25, id: 25 }
]

export default function Filters ({ onChange, value, onSearchChange, searchValue, actions }) {
  return (
    <div className='flex flex-col mx-4 lg:mx-auto md:flex-row justify-between mb-2'>
      <InputText onChange={onSearchChange} value={searchValue} label='Buscar' inputId='search' className='relative mb-2' placeholder='Detalle, referencia…' icon={<SearchIcon />} />
      {!actions && <Dropdown optionLabel='Filas por página' options={filas} className='mb-2' onChange={onChange} value={value} name='rows' />}
    </div>
  )
}
