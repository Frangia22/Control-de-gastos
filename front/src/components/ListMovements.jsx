import Filters from './Filters'

export function ListMovements ({ title, dataRow, icon, bgIcon, onViewDetail, actions, onSearchChange, searchValue }) {
  const handleViewDetail = (item) => {
    onViewDetail(item)
  }
  return (
    <div className='mx-4 bg-slate-50 dark:bg-slate-800 rounded-xl'>
      <h1 className='text-lg m-0 p-1 text-center'>{title}</h1>
      {actions && <Filters onSearchChange={onSearchChange} actions searchValue={searchValue} />}
      <ul className='flex flex-col mx-2'>
        {dataRow && dataRow.length > 0
          ? dataRow.map(item =>
            <li key={item.id} className='odd:bg-slate-200/5 even:bg-slate-200 dark:odd:bg-slate-900/5 dark:even:bg-slate-900 flex flex-row' onClick={() => handleViewDetail(item)}>
              <div className='select-none cursor-pointer rounded-md flex flex-1 items-center p-2  transition duration-500 ease-in-out transform hover:-translate-y-1 hover:shadow-lg'>
                <div className={`flex flex-col rounded-md w-10 h-10 ${bgIcon} font-bold justify-center items-center mr-4`}>
                  {icon}
                </div>
                <div className='flex-1 pl-1 mr-16'>
                  <div className='font-medium text-slate-950 dark:text-slate-50'>{item.detail}</div>
                  <div className='text-gray-600 dark:text-slate-300 text-sm'>{item.date.slice(0, 10)}</div>
                </div>
                <div className='text-base font-bold text-slate-950 dark:text-slate-50'>$ {item.amount}</div>
              </div>
            </li>
          )
          : <li className='text-center list-none'>No hay registros</li>}
      </ul>
    </div>
  )
}
