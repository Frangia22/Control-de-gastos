import { Card } from '../components/Card'
import { ListMovements } from '../components/ListMovements'
import { Table } from '../components/Table'
import { useLastMovements } from '../hooks/useIncome'
import { BalanceIcon, ExpensesIcon, IncomesIcon } from '../partials/Icons'
const headersIncome = [
  { key: 'detail', name: 'Detalles' },
  { key: 'date', name: 'Fecha' },
  { key: 'amount', name: 'Monto' },
  { key: 'WayToPay.name', name: 'Forma de pago' }
]
const headersExpense = [
  { key: 'detail', name: 'Detalles' },
  { key: 'date', name: 'Fecha' },
  { key: 'amount', name: 'Monto' },
  { key: 'WayToPay.name', name: 'Forma de pago' },
  { key: 'status', name: 'Estado' }
]
export function Dashboard () {
  const { lastIncome, lastExpense, incomeTotal, expenseTotal, balance } = useLastMovements()
  return (
    <main className='flex flex-col w-full'>
      <section className='flex flex-col lg:flex-row items-center justify-around lg:h-full lg:w-auto mx-4 lg:my-2'>
        <Card title='Ingresos' icon={<IncomesIcon classIcon='bg-blue-100 dark:bg-green-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14 lg:w-8 lg:h-8' />} amount={incomeTotal} />
        <Card title='Egresos' icon={<ExpensesIcon classIcon='bg-blue-100 dark:bg-red-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14 lg:w-8 lg:h-8' />} amount={expenseTotal} />
        <Card title='Balance' icon={<BalanceIcon classIcon='bg-blue-100 dark:bg-blue-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14 lg:w-8 lg:h-8' />} amount={balance} />
      </section>
      <section className='hidden lg:flex lg:flex-row'>
        <Table title='Ultimos ingresos' width='w-full lg:w-1/2' headers={headersIncome} dataRow={lastIncome} />
        <Table title='Ultimos egresos' width='w-full lg:w-1/2' headers={headersExpense} dataRow={lastExpense} />
      </section>
      <section className='flex flex-col gap-4 lg:hidden'>
        <ListMovements title='Ultimos ingresos' dataRow={lastIncome} icon={<IncomesIcon />} bgIcon='bg-green-500/70 dark:bg-green-700/90' />
        <ListMovements title='Ultimos egresos' dataRow={lastExpense} icon={<ExpensesIcon />} bgIcon='bg-red-500/70 dark:bg-red-700/90' />
      </section>
      <div className='h-20 lg:hidden' />
    </main>

  )
}
