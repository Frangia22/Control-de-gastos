import { Card } from '../components/Card'
import { BalanceIcon, ExpensesIcon, IncomesIcon } from '../partials/Icons'
import { Sidebar } from '../partials/Sidebar'

export function Dashboard () {
  return (
    <div className='flex'>
      <Sidebar />
      <section className='flex flex-col lg:flex-row items-center justify-around w-full h-full mx-4'>
        <Card title='Ingresos' icon={<IncomesIcon classIcon='bg-blue-100 rounded-xl lg:rounded-md p-1 w-16 h-16 lg:w-8 lg:h-8' />} amount='10000' />
        <Card title='Egresos' icon={<ExpensesIcon classIcon='bg-blue-100 rounded-xl lg:rounded-md p-1 w-16 h-16 lg:w-8 lg:h-8' />} amount='2500' />
        <Card title='Balance' icon={<BalanceIcon classIcon='bg-blue-100 rounded-xl lg:rounded-md p-1 w-16 h-16 lg:w-8 lg:h-8' />} amount='7500' />
      </section>
    </div>
  )
}
