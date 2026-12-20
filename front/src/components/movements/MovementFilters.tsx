import { SearchIcon } from '../../partials/Icons'

const rowOptions = [
  { name: 5, id: 5 },
  { name: 15, id: 15 },
  { name: 25, id: 25 }
]

interface MovementFiltersProps {
  searchValue: string
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  rows: number
  onRowsChange: (event: React.ChangeEvent<HTMLSelectElement>) => void
  showRowsSelector?: boolean
}

export function MovementFilters ({
  searchValue,
  onSearchChange,
  rows,
  onRowsChange,
  showRowsSelector = true
}: MovementFiltersProps) {
  return (
    <div className='mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
      <label className='flex w-full flex-col gap-1 sm:max-w-md'>
        <span className='text-sm font-medium text-ft-text dark:text-ft-text-dark'>Buscar</span>
        <span className='relative block'>
          <span className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ft-text-muted dark:text-ft-text-muted-dark'>
            <SearchIcon classIcon='' />
          </span>
          <input
            id='movement-search'
            type='search'
            aria-label='Buscar'
            value={searchValue}
            onChange={onSearchChange}
            placeholder='Detalle, referencia…'
            className='ft-search min-h-touch w-full rounded-ft-lg border border-ft-border bg-ft-surface py-2 pl-10 pr-3 text-sm shadow-sm outline-none transition-colors focus:border-ft-primary focus:ring-2 focus:ring-ft-primary/20 dark:border-ft-border-dark dark:bg-ft-surface-dark dark:focus:border-ft-primary-dark'
          />
        </span>
      </label>
      {showRowsSelector && (
        <label className='flex w-full flex-col gap-1 sm:w-40'>
          <span className='text-sm font-medium text-ft-text dark:text-ft-text-dark'>Filas por página</span>
          <select
            aria-label='Filas por página'
            value={rows}
            onChange={onRowsChange}
            className='min-h-touch rounded-ft-lg border border-ft-border bg-ft-surface px-3 py-2 text-sm shadow-sm outline-none transition-colors focus:border-ft-primary focus:ring-2 focus:ring-ft-primary/20 dark:border-ft-border-dark dark:bg-ft-surface-dark dark:focus:border-ft-primary-dark'
          >
            {rowOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.name}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}
