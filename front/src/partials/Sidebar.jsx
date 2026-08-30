import { useContext, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { BurgerIcon, HomeIcon, IncomesIcon, ExpensesIcon, ConfigAccountIcon, LogoutIcon, UserIcon, UsersIcon, BudgetsIcon, SavingsIcon } from './Icons'
import { ItemLink, ItemUser } from './ItemLink'
import './Sidebar.css'
import { AuthContext } from '../context/useAuth'

export function Sidebar () {
  const { token, user, logout } = useContext(AuthContext)
  const [sidebar, setSidebar] = useState(false)
  const navigate = useNavigate()
  const handleLogout = async () => {
    await logout()
    navigate('/sign-in')
  }
  const initialWordUser = user?.username && user.username[0].toUpperCase()
  const pathname = window.location.pathname
  return (
    <>
      <nav className={`hidden z-50 lg:flex flex-col lg:fixed lg:w-12 bg-transparent lg:bg-transparent ${token ? 'bg-white dark:bg-gray-700 lg:bg-slate-100 dark:lg:bg-slate-900 lg:bg-gradient-to-l lg:from-slate-50 dark:lg:from-slate-800 shadow-inner' : 'bg-transparent dark:bg-transparent h-0 md:w-0'}  lg:h-screen ${sidebar ? 'lg:w-40' : token ? 'lg:w-12' : 'sm:hidden'}`}>
        <ul className={`flex w-screen justify-evenly lg:flex-col lg:w-full !ml-0 lg:justify-start list-none ${sidebar ? 'items-start' : ''} ${token ? '' : 'hidden'} `}>
          <li className={`hidden lg:block ${sidebar ? 'self-end mx-4' : 'lg:block'}`}>
            <NavLink aria-label='Open menu' onClick={() => setSidebar(!sidebar)}>
              <BurgerIcon />
            </NavLink>
          </li>
          <ItemLink sidebar={sidebar} to='/dashboard' title='Home' icon={<HomeIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/dashboard' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} />
          <ItemLink sidebar={sidebar} to='/income' title='Ingresos' icon={<IncomesIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/income' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} />
          <ItemLink sidebar={sidebar} title='Egresos' to='/expense' icon={<ExpensesIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' />} />
          <ItemLink sidebar={sidebar} title='Presupuestos' to='/budgets' icon={<BudgetsIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/budgets' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} />
          <ItemLink sidebar={sidebar} title='Ahorros' to='/savings' icon={<SavingsIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/savings' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} />
          <ItemLink sidebar={sidebar} title='Conexiones IA' to='/ai-connections' icon={<ConfigAccountIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/ai-connections' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} />
          <ItemLink sidebar={sidebar} to='/account' title='Cuenta' icon={<UserIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/account' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} />
          {user.rol === 'Admin' ? <ItemLink sidebar={sidebar} to='/users' title='Usuarios' showInMobile icon={<UsersIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/users' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} /> : null}
          {user.rol === 'Admin' ? <ItemLink sidebar={sidebar} to='/config' title='Configuración' showInMobile icon={<ConfigAccountIcon classIcon='w-6 h-6 hover:scale-125 lg:hover:105 dark:hover:stroke-slate-950 lg:hover:stroke-slate-950 dark:lg:hover:stroke-slate-50' fill={pathname === '/config' ? 'fill-slate-950 dark:fill-slate-50' : 'fill-none'} />} /> : null}
        </ul>
        <div className='p-4 lg:px-0 border-t border-slate-200 dark:border-slate-800 hidden md:flex flex-col items-center justify-center w-full'>
          <ItemUser sidebar={sidebar} username={user?.username} initialWordUser={initialWordUser} />
          <div className='mt-2 lg:w-full'>
            <ItemLink sidebar={sidebar} title='Logout' onClick={handleLogout} icon={<LogoutIcon classIcon='w-6 h-6' />} />
          </div>
        </div>
      </nav>
    </>
  )
}
