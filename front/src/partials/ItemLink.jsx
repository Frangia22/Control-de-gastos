export function ItemUser ({ sidebar, username }) {
  return (
    <li className='hidden lg:block lg:mx-8'>
      <div className='flex flex-row gap-2 justify-center'>
        <span className='grid size-6 place-items-center rounded-2xl bg-red-500 text-xs dark:text-slate-50 text-gray-900'>
          L
        </span>
        {sidebar ? <span className='text-gray-900 dark:text-slate-50 hover:font-bold'>{username}</span> : ''}
      </div>
    </li>
  )
}

export function ItemLink ({ sidebar, title, icon }) {
  /* Condicional para alternar entre un item y otro
    <>
      {isUserIcon
        ? <ItemUser sidebar={sidebar} username={title} />
        : <li className='mx-8'>
          <a className={`flex flex-row gap-2 bg-blue-50 text-gray-900 ${sidebar ? 'w-28 hover:bg-blue-200' : 't group relative rounded px-2 py-1.5'}`}>
            {icon}
            {sidebar ? <span className='text-gray-900 hover:font-bold'>{title}</span> : ''}
            <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
              {title}
            </span>
          </a>
           eslint-disable-next-line react/jsx-closing-tag-location
        </li>}
      </> */
  return (
    <li className='lg:mx-8'>
      <a className={`flex flex-col items-center lg:flex-row lg:gap-2 dark:text-slate-50 text-gray-900 ${sidebar ? 'w-28 hover:bg-blue-200 hover:dark:bg-blue-500' : 't group relative rounded px-2 py-1.5'}`}>
        {icon}
        {sidebar ? <span className='text-gray-900 dark:text-slate-50 hover:font-bold'>{title}</span> : ''}
        <span className='lg:hidden text-slate-950 dark:text-slate-50'>{title}</span>
        <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 dark:bg-slate-800 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
          {title}
        </span>
      </a>
    </li>
  )
}
