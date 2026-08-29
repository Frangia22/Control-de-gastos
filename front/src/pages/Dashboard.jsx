import { useState, useEffect } from 'react'
import { Card } from '../components/Card'
import { ListMovements } from '../components/ListMovements'
import { Table } from '../components/Table'
import { useLastMovements, useMonthlyStats } from '../hooks/useMovements'
import { BalanceIcon, ExpensesIcon, IncomesIcon, SavingsIcon } from '../partials/Icons'
import { useDashboardPreferences } from '../hooks/useDashboardPreferences'
import { ModalView } from '../components/Modal'
import { ButtonsTable } from '../components/ButtonsTable'
import ReactApexChart from 'react-apexcharts'
import { ExpenseCategoryChart } from '../components/ExpenseCategoryChart'
import { MonthlyStatsCard } from '../components/MonthlyStatsCard'
import { getExpensesByCategory } from '../services/movements'
import { getProjections, getNotifications } from '../services/intelligence'
import { NotificationSettings } from '../components/NotificationSettings'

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
export default function Dashboard () {
  const { lastIncome, lastExpense, incomeTotal, expenseTotal, balance, movementsHistory, incomePercentage, expensePercentage, balancePercentage, conversionWarning } = useLastMovements()
  const { monthlyStats } = useMonthlyStats()
  const {
    showSavingsTotal,
    savingsTotalArs,
    conversionWarning: savingsConversionWarning,
    loading: prefsLoading,
    toggleSavingsTotal
  } = useDashboardPreferences()
  const [visible, setVisible] = useState(false)
  const [amount, setAmount] = useState(0)
  const [date, setDate] = useState('')
  const [detail, setDetail] = useState('')
  const [wayToPayName, setWayToPayName] = useState('')
  const [status, setStatus] = useState('')
  const [expensesByCategory, setExpensesByCategory] = useState([])
  const [projections, setProjections] = useState([])
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const date = new Date()
    const month = date.getMonth() + 1
    const year = date.getFullYear()
    getExpensesByCategory(month, year).then(setExpensesByCategory)
    getProjections().then((result) => setProjections(result?.projections || []))
    getNotifications().then(setNotifications)
  }, [])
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
  const ingresosArs = []
  const egresosArs = []
  const ingresosUsd = []
  const egresosUsd = []
  movementsHistory.forEach((movement) => {
    ingresosArs.push(movement.byCurrency?.ARS?.income || 0)
    egresosArs.push(movement.byCurrency?.ARS?.expense || 0)
    ingresosUsd.push(movement.byCurrency?.USD?.income || 0)
    egresosUsd.push(movement.byCurrency?.USD?.expense || 0)
  })
  const series = [
    { name: 'Ingresos ARS', data: ingresosArs },
    { name: 'Egresos ARS', data: egresosArs },
    { name: 'Ingresos USD', data: ingresosUsd },
    { name: 'Egresos USD', data: egresosUsd }
  ]
  const options = {
    chart: {
      type: 'bar',
      foreColor: ['#f8fafc', '#020617']
    },
    plotOptions: {
      bar: {
        borderRadius: 10,
        borderRadiusApplication: 'end'
      }
    },
    title: {
      text: 'Historial por moneda (sin total ARS unificado)',
      align: 'center',
      floating: false,
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#f1f5f9'
      }
    },
    tooltip: {
      theme: 'dark'
    },
    dataLabels: {
      enabled: false
    },
    colors: ['#21c45d', '#dc2828', '#3b82f6', '#f59e0b'],
    fill: {
      colors: ['#21c45d', '#dc2828', '#3b82f6', '#f59e0b']
    },
    xaxis: {
      categories: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    },
    yaxis: {
      labels: {
        formatter: (val) => {
          return val / 1000 + 'K'
        }
      }
    }
  }

  return (
    <main className='flex flex-col w-full lg:ml-[48px] lg:w-[calc(100vw-64px)]'>
      <section className='flex flex-col md:flex-row items-center gap-4 lg:gap-8 justify-between md:items-stretch lg:h-full lg:w-auto mx-4 lg:my-2 flex-wrap'>
        {conversionWarning && (
          <p className='w-full rounded-md bg-amber-500/20 px-4 py-2 text-sm text-amber-900 dark:text-amber-100'>
            {conversionWarning}
          </p>
        )}
        <Card title='Ingresos' icon={<IncomesIcon classIcon='bg-green-400/75 dark:bg-green-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14' />} amount={incomeTotal} percentage={incomePercentage} />
        <Card title='Egresos' icon={<ExpensesIcon classIcon='bg-red-400/75 dark:bg-red-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14' />} amount={expenseTotal} percentage={expensePercentage} />
        <Card title='Balance' icon={<BalanceIcon classIcon='bg-blue-400/75 dark:bg-blue-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14' />} amount={balance} percentage={balancePercentage} />
        {showSavingsTotal && (
          <Card
            title='Ahorros'
            icon={<SavingsIcon classIcon='bg-violet-400/75 dark:bg-violet-500/90 rounded-xl lg:rounded-md p-1 w-14 h-14' />}
            amount={savingsTotalArs ?? 0}
          />
        )}
      </section>
      <section className='mx-4 my-2'>
        <article className='rounded-lg bg-slate-800 border border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
          <div>
            <h3 className='text-slate-100 font-medium'>Total ahorrado en el dashboard</h3>
            <p className='text-sm text-slate-400'>Mostrar la suma de tus wallets convertida a ARS.</p>
            {showSavingsTotal && savingsConversionWarning && (
              <p className='text-sm text-amber-300 mt-2'>{savingsConversionWarning}</p>
            )}
          </div>
          <label className='flex items-center gap-2 text-slate-200 shrink-0'>
            <input
              type='checkbox'
              checked={showSavingsTotal}
              disabled={prefsLoading}
              onChange={(e) => toggleSavingsTotal(e.target.checked)}
            />
            Mostrar total
          </label>
        </article>
      </section>
      <section className='mx-4 my-4'>
        <MonthlyStatsCard stats={monthlyStats} />
      </section>
      <section className='flex flex-col lg:flex-row items-center justify-between lg:w-auto mx-4 lg:my-2 lg:gap-[20px]'>
        <article className='rounded-lg w-full dark:bg-slate-800 p-2 my-4'>
          <ReactApexChart
            options={options}
            series={series}
            type='bar'
            height={305}
          />
        </article>
        <ExpenseCategoryChart data={expensesByCategory} />
        {/* <ResponsiveContainer className='rounded-lg dark:bg-slate-800 p-2' width='100%' height={250}>
          <AreaChart
            width={500}
            height={200}
            data={movementsHistory}
            margin={{
              top: 5,
              right: 10,
              left: 10,
              bottom: 5
            }}
          >
            <XAxis className='hidden md:block' tick={{ fill: '#f0f0f0' }} dataKey='Mes' tickFormatter={1} />
            <YAxis an scale='linear' tick={{ fill: '#f0f0f0' }} />
            <Tooltip labelStyle={{ color: '#000000' }} />
            <Legend />
            <Area type='monotoneX' dataKey='Ingresos' fill='#21b55a' stroke='#21b55a' legendType='start' activeDot={{ stroke: 'green' }} />
            <Area type='monotoneX' dataKey='Egresos' fill='#da4143' stroke='#da4143' legendType='start' dot={{ fill: 'red' }} />
          </AreaChart>
        </ResponsiveContainer> */}
      </section>

      <section className='hidden lg:flex lg:flex-col lg:gap-[20px] xl:gap-0 xl:flex-row mb-4'>
        <Table title='Ultimos ingresos' width='w-[calc(100vw-96px)] xl:basis-1/2' headers={headersIncome} dataRow={lastIncome} />
        <Table title='Ultimos egresos' width='w-[calc(100vw-96px)] xl:basis-1/2' headers={headersExpense} dataRow={lastExpense} />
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
      {/* Financial Intelligence Section */}
      <section className='flex flex-col lg:flex-row gap-4 mx-4 lg:my-2 lg:gap-[30px]'>
        {/* Projections */}
        <article className='flex-1 bg-slate-800 rounded-lg p-4 shadow-md my-0'>
          <h3 className='text-lg font-bold text-slate-100 mb-4'>Proyecciones a 3 meses</h3>
          <div className='space-y-3'>
            {projections.map((proj, index) => (
              <div key={index} className='flex justify-between items-center border-b border-slate-700 pb-2 last:border-0'>
                <span className='text-slate-300'>{proj.month}</span>
                <span className={`font-bold ${proj.projectedBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${proj.projectedBalance.toFixed(2)}
                </span>
              </div>
            ))}
            {projections.length === 0 && <p className='text-slate-400'>No hay datos suficientes para proyectar.</p>}
          </div>
        </article>

        {/* Notifications */}
        <article className='flex-1 bg-slate-800 rounded-lg p-4 shadow-md my-0'>
          <h3 className='text-lg font-bold text-slate-100 mb-4'>Notificaciones Inteligentes</h3>
          <div className='space-y-3 max-h-60 overflow-y-auto'>
            {notifications.map((notif, index) => (
              <div
                key={index} className={`p-3 rounded-md border-l-4 ${
                notif.type === 'alert'
? 'bg-red-900/20 border-red-500'
                : notif.type === 'warning'
? 'bg-yellow-900/20 border-yellow-500'
                : 'bg-blue-900/20 border-blue-500'
              }`}
              >
                <p className='text-slate-200 text-sm'>{notif.message}</p>
              </div>
            ))}
            {notifications.length === 0 && <p className='text-slate-400'>No hay notificaciones nuevas.</p>}
          </div>
        </article>
        <NotificationSettings />
      </section>
      <div className='h-20 lg:hidden' />
    </main>

  )
}
