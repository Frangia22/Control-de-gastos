import { useState } from 'react'
import { BurgerIcon, HomeIcon, IncomesIcon, ExpensesIcon, ConfigAccountIcon, LogoutIcon } from './Icons'

export function Sidebar () {
  const [sidebar, setSidebar] = useState(false)
  return (
    <>
      <nav className={`hidden lg:block bg-gradient-to-l from-slate-50 h-screen ${sidebar ? 'w-40' : 'w-12'}`}>
        <ul className={`flex flex-col list-none ${sidebar ? 'items-start' : ''}`}>
          <li className={sidebar ? 'self-end mx-4' : ''}>
            <a onClick={() => setSidebar(!sidebar)}>
              <BurgerIcon />
            </a>
          </li>
          <li className='mx-8 text-gray-900'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <HomeIcon />
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Home</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Home
              </span>
            </a>
          </li>
          <li className='mx-8'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <IncomesIcon />
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Ingresos</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Ingresos
              </span>
            </a>
          </li>
          <li className='mx-8'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <ExpensesIcon />
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Egresos</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Egresos
              </span>
            </a>
          </li>
          <li className='mx-8'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <ConfigAccountIcon />
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Cuenta</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Cuenta
              </span>
            </a>
          </li>
          <li className='mx-8'>
            <div className='flex flex-row gap-2 justify-center'>
              <span className='grid size-6 place-items-center rounded-2xl bg-red-500 text-xs text-gray-900'>
                L
              </span>
              {sidebar ? <span className='text-gray-900 hover:font-bold'>User</span> : ''}
            </div>
          </li>
          <li className='mx-8'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <LogoutIcon />
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Logout</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Logout
              </span>
            </a>
          </li>
        </ul>
      </nav>
    </>
  )
}
