import { Card } from '../components/Card'
import { ListMovements } from '../components/ListMovements'
import { Table } from '../components/Table'
import { BalanceIcon, ExpensesIcon, IncomesIcon } from '../partials/Icons'
import { Sidebar } from '../partials/Sidebar'
const headersIncome = [
  { key: 'details', name: 'Detalles' },
  { key: 'date', name: 'Fecha' },
  { key: 'amount', name: 'Monto' },
  { key: 'waytopay', name: 'Forma de pago' }
]
const headersExpense = [
  { key: 'details', name: 'Detalles' },
  { key: 'date', name: 'Fecha' },
  { key: 'amount', name: 'Monto' },
  { key: 'waytopay', name: 'Forma de pago' },
  { key: 'status', name: 'Estado' }
]
const incomes = [
  { id: 1, details: 'Sueldo', date: '21-02-2024', amount: 150000, waytopay: 'Transferencia' },
  { id: 2, details: 'Sueldo', date: '21-02-2024', amount: 100000, waytopay: 'Transferencia' },
  { id: 3, details: 'Sueldo', date: '21-01-2024', amount: 150000, waytopay: 'Transferencia' },
  { id: 4, details: 'Sueldo', date: '21-01-2024', amount: 100000, waytopay: 'Transferencia' },
  { id: 5, details: 'Sueldo', date: '21-12-2023', amount: 100000, waytopay: 'Transferencia' }
]
const expenses = [
  { id: 1, details: 'Super', date: '21-02-2024', amount: 15000, waytopay: 'Debito', status: 'Pagado' },
  { id: 2, details: 'Panaderia', date: '20-02-2024', amount: 10000, waytopay: 'Efectivo', status: 'Pagado' },
  { id: 3, details: 'Carniceria', date: '18-02-2024', amount: 15000, waytopay: 'Debito', status: 'Pagado' },
  { id: 4, details: 'Cancha', date: '21-01-2024', amount: 1000, waytopay: 'Efectivo', status: 'Pagado' },
  { id: 5, details: 'Compras', date: '21-12-2023', amount: 10000, waytopay: 'Transferencia', status: 'No pagado' }
]

export function Dashboard () {
  return (
    <div className='flex'>
      <Sidebar />
      <main className='flex flex-col w-full'>
        <section className='flex flex-col lg:flex-row items-center justify-around lg:h-full lg:w-auto mx-4 lg:my-2'>
          <Card title='Ingresos' icon={<IncomesIcon classIcon='bg-blue-100 dark:bg-green-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14 lg:w-8 lg:h-8' />} amount='10000' />
          <Card title='Egresos' icon={<ExpensesIcon classIcon='bg-blue-100 dark:bg-red-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14 lg:w-8 lg:h-8' />} amount='2500' />
          <Card title='Balance' icon={<BalanceIcon classIcon='bg-blue-100 dark:bg-blue-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14 lg:w-8 lg:h-8' />} amount='7500' />
        </section>
        <section className='hidden lg:flex lg:flex-row'>
          <Table title='Ultimos ingresos' headers={headersIncome} dataRow={incomes} />
          <Table title='Ultimos egresos' headers={headersExpense} dataRow={expenses} />
        </section>
        <section className='flex flex-col gap-4 lg:hidden'>
          <ListMovements title='Ultimos ingresos' dataRow={incomes} icon={<IncomesIcon />} bgIcon='bg-green-500/70 dark:bg-green-700/90' />
          <ListMovements title='Ultimos egresos' dataRow={expenses} icon={<ExpensesIcon />} bgIcon='bg-red-500/70 dark:bg-red-700/90' />
        </section>
        <div className='h-20 lg:hidden' />
      </main>
    </div>
  )
}
