export function ButtonsTable ({ value }) {
  switch (value) {
    case 'Pagado':
      return (
        <div className='w-max'>
          <div className='relative grid items-center font-bold uppercase whitespace-nowrap select-none bg-green-300/50 text-green-600 dark:bg-green-200/85 dark:text-green-600 py-0.5 px-2 text-xs rounded-md'>
            <span className=''>{value}</span>
          </div>
        </div>
      )
    case 'Pendiente':
      return (
        <div className='w-max'>
          <div className='relative grid items-center font-bold uppercase whitespace-nowrap select-none bg-yellow-300/50 text-yellow-600 dark:bg-yellow-200/85 dark:text-yellow-600 py-0.5 px-2 text-xs rounded-md'>
            <span className=''>{value}</span>
          </div>
        </div>
      )
    case 'No pagado':
      return (
        <div className='w-max'>
          <div className='relative grid items-center font-bold uppercase whitespace-nowrap select-none bg-red-300/50 text-red-600 dark:bg-red-200/85 dark:text-red-600 py-0.5 px-2 text-xs rounded-md'>
            <span className=''>{value}</span>
          </div>
        </div>
      )
    default:
      return ''
  }
}
export function Button ({ title, buttonStyle, iconButton, onClick, type, disabled }) {
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`text-center text-base ${buttonStyle}`}>
      {iconButton}
      {title}
    </button>
  )
}
