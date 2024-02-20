import { useState } from 'react'
import { BurgerIcon, HomeIcon, IncomesIcon, ExpensesIcon, ConfigAccountIcon, LogoutIcon } from './Icons'
import { ItemLink, ItemUser } from './ItemLink'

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
          <ItemLink sidebar={sidebar} title='Home' icon={<HomeIcon />} />
          <ItemLink sidebar={sidebar} title='Ingresos' icon={<IncomesIcon />} />
          <ItemLink sidebar={sidebar} title='Egresos' icon={<ExpensesIcon />} />
          <ItemLink sidebar={sidebar} title='Cuenta' icon={<ConfigAccountIcon />} />
          <ItemUser sidebar={sidebar} username='User' />
          <ItemLink sidebar={sidebar} title='Logout' icon={<LogoutIcon />} />
        </ul>
      </nav>
    </>
  )
}
