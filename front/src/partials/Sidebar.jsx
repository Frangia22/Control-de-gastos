import { useState } from 'react'

export function Sidebar () {
  const [sidebar, setSidebar] = useState(false)
  return (
    <>
      <nav className={`hidden lg:block bg-gradient-to-l from-slate-50 h-screen ${sidebar ? 'w-40' : 'w-12'}`}>
        <ul className={`flex flex-col list-none ${sidebar ? 'items-start' : ''}`}>
          <li className={sidebar ? 'self-end mx-4' : ''}>
            <a onClick={() => setSidebar(!sidebar)}>
              <svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' strokeWidth={1.5} stroke='currentColor' className='w-6 h-6 text-gray-900'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5' />
              </svg>
            </a>
          </li>
          <li className='mx-8 text-gray-900'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' strokeWidth={1.5} stroke='currentColor' className='w-6 h-6 text-gray-900'>
                <path strokeLinecap='round' strokeLinejoin='round' d='m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25' />
              </svg>
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Home</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Home
              </span>
            </a>
          </li>
          <li className='mx-8'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' strokeWidth={1.5} stroke='currentColor' className='w-6 h-6 text-gray-900'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941' />
              </svg>
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Ingresos</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Ingresos
              </span>
            </a>
          </li>
          <li className='mx-8'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' strokeWidth={1.5} stroke='currentColor' className='w-6 h-6 text-bluegray'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M2.25 6 9 12.75l4.286-4.286a11.948 11.948 0 0 1 4.306 6.43l.776 2.898m0 0 3.182-5.511m-3.182 5.51-5.511-3.181' />
              </svg>
              {sidebar ? <span className='text-gray-900 hover:font-bold'>Egresos</span> : ''}
              <span className='invisible absolute start-full top-1/2 ms-4 -translate-y-1/2 rounded bg-gray-900 px-2 py-1.5 text-xs font-medium text-white group-hover:visible'>
                Egresos
              </span>
            </a>
          </li>
          <li className='mx-8'>
            <a className={`flex flex-row gap-2 ${sidebar ? '' : 't group relative rounded bg-blue-50 px-2 py-1.5 text-blue-700'}`}>
              <svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' strokeWidth={1.5} stroke='currentColor' className='w-6 h-6 text-gray-900'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z' />
                <path strokeLinecap='round' strokeLinejoin='round' d='M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z' />
              </svg>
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
              <svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' strokeWidth={1.5} stroke='currentColor' className='w-6 h-6 text-gray-900'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15' />
              </svg>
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
