import { NavLink } from 'react-router-dom'

export function ItemUser ({ sidebar, username, initialWordUser }) {
  return (
    <div className={`flex items-center gap-3 transition-opacity duration-300 ${sidebar ? 'opacity-100' : 'justify-center'}`}>
      <span className='grid size-8 place-items-center rounded-full bg-violet-600 text-sm font-bold text-white shadow-lg'>
        {initialWordUser}
      </span>
      {sidebar && (
        <span className='text-sm font-medium text-slate-900 dark:text-slate-100 truncate'>
          {username}
        </span>
      )}
    </div>
  )
}

export function ItemLink ({ sidebar, title, icon, to, onClick }) {
  return (
    <li className='w-full px-2'>
      <NavLink
        aria-label={title}
        onClick={onClick}
        to={to}
        className={({ isActive }) => `
          flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative
          ${isActive
            ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
          }
          ${!sidebar ? 'justify-center' : ''}
        `}
      >
        <span className='shrink-0'>{icon}</span>

        {sidebar && (
          <span className='font-medium text-sm truncate animate-in fade-in duration-200'>
            {title}
          </span>
        )}

        {/* Tooltip for collapsed state */}
        {!sidebar && (
          <div className='absolute left-full ml-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity group-hover:z-100 whitespace-nowrap'>
            {title}
          </div>
        )}
      </NavLink>
    </li>
  )
}
