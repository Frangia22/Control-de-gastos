import { useState } from 'react'
import { Card } from '../components/Card'
import { ListMovements } from '../components/ListMovements'
import { Table } from '../components/Table'
import { useLastMovements } from '../hooks/useMovements'
import { BalanceIcon, ExpensesIcon, IncomesIcon } from '../partials/Icons'
import { ModalView } from '../components/Modal'
import { ButtonsTable } from '../components/ButtonsTable'
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Legend, Tooltip, Rectangle } from 'recharts'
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
const data = [
  {
    month: 'Enero',
    balance: 500
  },
  {
    month: 'Febrero',
    balance: 1000
  },
  {
    month: 'Marzo',
    balance: 2000
  },
  {
    month: 'Abril',
    balance: 4000
  },
  {
    month: 'Mayo',
    balance: 3000
  }
]
export default function Dashboard () {
  const { lastIncome, lastExpense, incomeTotal, expenseTotal, balance } = useLastMovements()
  const [visible, setVisible] = useState(false)
  const [amount, setAmount] = useState(0)
  const [date, setDate] = useState('')
  const [detail, setDetail] = useState('')
  const [wayToPayName, setWayToPayName] = useState('')
  const [status, setStatus] = useState('')
  const handleViewDetail = (item) => {
    const { amount, detail, date, 'WayToPay.name': wayToPayName, status } = item
    setVisible(true)
    setAmount(amount)
    setDate(date)
    setDetail(detail)
    setWayToPayName(wayToPayName)
    setStatus(status)
  }
  const handleClose = (event) => {
    // Verificar si el clic se realizó en el área opaca del modal
    (event.target.classList.contains('fixed')) ? setVisible(false) : setVisible(false)
  }
  return (
    <main className='flex flex-col w-full'>
      <section className='flex flex-col lg:flex-row items-center gap-8 justify-between lg:h-full lg:w-auto mx-4 lg:my-2'>
        <Card title='Ingresos' icon={<IncomesIcon classIcon='bg-green-400/75 dark:bg-green-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14' />} amount={incomeTotal} />
        <Card title='Egresos' icon={<ExpensesIcon classIcon='bg-red-400/75 dark:bg-red-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14' />} amount={expenseTotal} />
        <Card title='Balance' icon={<BalanceIcon classIcon='bg-blue-400/75 dark:bg-blue-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14' />} amount={balance} />
      </section>
      <section className='flex flex-col lg:flex-row items-center gap-8 justify-between lg:h-full lg:w-auto mx-4 lg:my-2'>
        <BarChart
          width={600}
          height={300}
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5
          }}
        >
          <CartesianGrid strokeDasharray='3 3' />
          <XAxis dataKey='month' />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey='balance' fill='#8884d8' activeBar={<Rectangle fill='pink' stroke='blue' />} />
        </BarChart>
      </section>
      <section className='hidden lg:flex lg:flex-row'>
        <Table title='Ultimos ingresos' width='w-full lg:basis-1/2' headers={headersIncome} dataRow={lastIncome} />
        <Table title='Ultimos egresos' width='w-full lg:basis-1/2' headers={headersExpense} dataRow={lastExpense} />
      </section>
      <section className='flex flex-col gap-4 lg:hidden'>
        <ListMovements title='Ultimos ingresos' dataRow={lastIncome} icon={<IncomesIcon />} bgIcon='bg-green-500/70 dark:bg-green-700/90' onViewDetail={handleViewDetail} />
        <ListMovements title='Ultimos egresos' dataRow={lastExpense} icon={<ExpensesIcon />} bgIcon='bg-red-500/70 dark:bg-red-700/90' onViewDetail={handleViewDetail} />
        <ModalView header='Operación' onClick={handleClose} className={visible ? 'fixed z-40 inset-0 w-full overflow-y-auto bg-slate-950/50' : 'hidden'}>
          <div className='flex flex-col'>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Monto:<span className='font-bold'> $ {amount}</span></p>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Detalle:<span className='font-bold'> {detail}</span></p>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Fecha:<span className='font-bold'> {date.slice(0, 10)}</span></p>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Forma de pago:<span className='font-bold'> {wayToPayName}</span></p>
            {status && <p className='text-xl text-slate-950 dark:text-slate-50 my-2 flex items-center gap-2'>Estado:<ButtonsTable value={status} /></p>}
          </div>
        </ModalView>
      </section>
      <div className='h-20 lg:hidden' />
    </main>

  )
}
