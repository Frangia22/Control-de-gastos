import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { BurgerIcon, HomeIcon, IncomesIcon, ExpensesIcon, ConfigAccountIcon, LogoutIcon } from './Icons'
import { ItemLink, ItemUser } from './ItemLink'
import './Sidebar.css'

export function Sidebar () {
  const [sidebar, setSidebar] = useState(false)
  return (
    <>
      <nav className={`footer z-40 opacity-95 shadow-inner h-20 w-screen lg:static lg:block bg-lime-500 dark:bg-green-900 lg:bg-transparent dark:lg:bg-transparent lg:bg-gradient-to-l lg:from-slate-50 dark:lg:from-slate-800 lg:h-screen ${sidebar ? 'lg:w-40' : 'lg:w-12'}`}>
        <ul className={`flex w-screen justify-evenly lg:flex-col lg:w-auto list-none ${sidebar ? 'items-start' : ''}`}>
          <li className={`hidden lg:block ${sidebar ? 'self-end mx-4' : 'lg:block'}`}>
            <NavLink onClick={() => setSidebar(!sidebar)}>
              <BurgerIcon />
            </NavLink>
          </li>
          <ItemLink sidebar={sidebar} to='/' title='Home' icon={<HomeIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' />} />
          <ItemLink sidebar={sidebar} to='/income' title='Ingresos' icon={<IncomesIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' />} />
          <ItemLink sidebar={sidebar} title='Egresos' icon={<ExpensesIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' />} />
          <ItemLink sidebar={sidebar} title='Cuenta' icon={<ConfigAccountIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' />} />
          <ItemUser sidebar={sidebar} username='User' />
          <ItemLink sidebar={sidebar} title='Logout' icon={<LogoutIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' />} />
        </ul>
      </nav>
    </>
  )
}
