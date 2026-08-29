import { NavLink, useLocation } from 'react-router-dom'
import { HomeIcon, IncomesIcon, ExpensesIcon, BudgetsIcon, SavingsIcon } from './Icons'

export function MobileBottomBar () {
  const { pathname } = useLocation()

  return (
    <nav className='fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t rounded-t-xl border-gray-200 dark:border-gray-800 lg:hidden safe-area-bottom'>
      <ul className='w-full flex justify-between items-center h-16 px-6'>
        <BottomNavItem
          to='/dashboard'
          icon={<HomeIcon classIcon='w-6 h-6' fill={pathname === '/dashboard' ? 'fill-[#F2F2F2]' : 'fill-none'} />}
          label='Inicio'
          isActive={pathname === '/dashboard'}
        />
        <BottomNavItem
          to='/income'
          icon={<IncomesIcon classIcon='w-6 h-6' fill={pathname === '/income' ? '' : 'fill-none'} />}
          label='Ingresos'
          isActive={pathname === '/income'}
        />

        {/* Center decorative element or spacer */}
        {/* <div className='w-12' />  Example if we had a FAB */}

        <BottomNavItem
          to='/expense'
          icon={<ExpensesIcon classIcon='w-6 h-6' fill={pathname === '/expense' ? '' : 'fill-none'} />}
          label='Egresos'
          isActive={pathname === '/expense'}
        />
        <BottomNavItem
          to='/budgets'
          icon={<BudgetsIcon classIcon='w-6 h-6' fill={pathname === '/budgets' ? 'fill-[#F2F2F2]' : 'fill-none'} />}
          label='Presupuesto'
          isActive={pathname === '/budgets'}
        />
        <BottomNavItem
          to='/savings'
          icon={<SavingsIcon classIcon='w-6 h-6' fill={pathname === '/savings' ? 'fill-[#F2F2F2]' : 'fill-none'} />}
          label='Ahorros'
          isActive={pathname === '/savings'}
        />
      </ul>
    </nav>
  )
}

function BottomNavItem ({ to, icon, label, isActive }) {
  return (
    <li className='flex-1'>
      <NavLink
        to={to}
        className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${
          isActive
            ? 'text-violet-600 dark:text-violet-400 font-semibold'
            : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
        }`}
      >
        <span className={isActive ? 'animate-bounce-short' : ''}>
          {icon}
        </span>
        <span className='text-[12px]'>{label}</span>
      </NavLink>
    </li>
  )
}
