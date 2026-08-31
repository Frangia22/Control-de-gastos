import { useEffect, useState } from 'react'
import { ListMovements } from '../components/ListMovements'
import { Table } from '../components/Table'
import { SummaryCard } from '../components/dashboard/SummaryCard'
import { Card as UiCard } from '../components/ui/Card'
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
import tokens from '../design-system/tokens.json'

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
  const {
    lastIncome,
    lastExpense,
    incomeTotal,
    expenseTotal,
    balance,
    movementsHistory,
    incomePercentage,
    expensePercentage,
    balancePercentage,
    conversionWarning
  } = useLastMovements()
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
  const [expensesByCategory, setExpensesByCategory] = useState<Array<{ category?: string; amount?: number }>>([])
  const [projections, setProjections] = useState<Array<{ month: string; projectedBalance: number }>>([])
  const [notifications, setNotifications] = useState<Array<{ type?: string; message: string }>>([])

  useEffect(() => {
    const now = new Date()
    getExpensesByCategory(now.getMonth() + 1, now.getFullYear())
      .then(setExpensesByCategory)
      .catch(() => setExpensesByCategory([]))
    getProjections()
      .then((result) => setProjections(result?.projections || []))
      .catch(() => setProjections([]))
    getNotifications()
      .then(setNotifications)
      .catch(() => setNotifications([]))
  }, [])

  const handleViewDetail = (item: Record<string, unknown>) => {
    setVisible(true)
    setAmount(Number(item.amount ?? 0))
    setDate(String(item.date ?? ''))
    setDetail(String(item.detail ?? ''))
    setWayToPayName(String(item['WayToPay.name'] ?? ''))
    setStatus(String(item.status ?? ''))
  }

  const handleClose = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).classList.contains('fixed')) {
      setVisible(false)
    }
  }

  const ingresosArs: number[] = []
  const egresosArs: number[] = []
  const ingresosUsd: number[] = []
  const egresosUsd: number[] = []

  movementsHistory.forEach((movement: { byCurrency?: Record<string, { income?: number; expense?: number }> }) => {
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

  const isDark = document.documentElement.classList.contains('dark')
  const periodLabel = new Intl.DateTimeFormat('es-AR', {
    month: 'long',
    year: 'numeric'
  }).format(new Date())

  const options = {
    chart: {
      type: 'bar' as const,
      foreColor: isDark ? '#f8fafc' : '#0f172a',
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        borderRadius: 10,
        borderRadiusApplication: 'end' as const
      }
    },
    title: {
      text: 'Historial por moneda (sin total ARS unificado)',
      align: 'center' as const,
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: isDark ? '#f1f5f9' : '#0f172a'
      }
    },
    tooltip: {
      theme: isDark ? 'dark' : 'light'
    },
    dataLabels: { enabled: false },
    colors: isDark ? tokens.chart.paletteDark : tokens.chart.palette,
    xaxis: {
      categories: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    },
    yaxis: {
      labels: {
        formatter: (val: number) => `${val / 1000}K`
      }
    }
  }

  return (
    <div className='mx-auto w-full max-w-7xl space-y-6 overflow-x-hidden pb-6'>
      <header>
        <p className='text-sm font-medium capitalize text-ft-primary dark:text-ft-primary-dark'>{periodLabel}</p>
        <h1 className='mt-1 text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark sm:text-3xl'>
          Resumen financiero
        </h1>
        <p className='mt-2 max-w-2xl text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Una vista general de tus ingresos, gastos y evolución del mes.
        </p>
      </header>

      <section className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
        {conversionWarning && (
          <p className='col-span-full rounded-ft-lg bg-ft-warning/15 px-4 py-3 text-sm text-ft-text dark:text-ft-text-dark' role='status'>
            {conversionWarning}
          </p>
        )}
        <SummaryCard title='Ingresos' icon={<IncomesIcon classIcon='h-6 w-6' />} amount={incomeTotal} percentage={incomePercentage} tone='success' />
        <SummaryCard title='Egresos' icon={<ExpensesIcon classIcon='h-6 w-6' />} amount={expenseTotal} percentage={expensePercentage} tone='danger' />
        <SummaryCard title='Balance' icon={<BalanceIcon classIcon='h-6 w-6' />} amount={balance} percentage={balancePercentage} tone='primary' />
        {showSavingsTotal && (
          <SummaryCard
            title='Ahorros'
            icon={<SavingsIcon classIcon='h-6 w-6' />}
            amount={savingsTotalArs ?? 0}
            tone='violet'
          />
        )}
      </section>

      <section>
        <MonthlyStatsCard stats={monthlyStats} />
      </section>

      <section className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
        <UiCard className='min-w-0 overflow-x-auto p-4'>
          <ReactApexChart options={options} series={series} type='bar' height={305} />
        </UiCard>
        <div className='flex-1'>
          <ExpenseCategoryChart data={expensesByCategory} />
        </div>
      </section>

      <section className='hidden gap-4 lg:grid lg:grid-cols-2'>
        <div className='flex-1 overflow-x-auto'>
          <Table title='Ultimos ingresos' width='w-full' headers={headersIncome} dataRow={lastIncome} />
        </div>
        <div className='flex-1 overflow-x-auto'>
          <Table title='Ultimos egresos' width='w-full' headers={headersExpense} dataRow={lastExpense} />
        </div>
      </section>

      <section className='flex flex-col gap-4 lg:hidden'>
        <ListMovements title='Ultimos ingresos' dataRow={lastIncome} icon={<IncomesIcon />} bgIcon='bg-green-500/70 dark:bg-green-700/90' onViewDetail={handleViewDetail} />
        <ListMovements title='Ultimos egresos' dataRow={lastExpense} icon={<ExpensesIcon />} bgIcon='bg-red-500/70 dark:bg-red-700/90' onViewDetail={handleViewDetail} />
        <ModalView header='Operación' onClick={handleClose} className={visible ? 'fixed inset-0 z-40 w-full overflow-y-auto bg-slate-950/50' : 'hidden'}>
          <div className='flex flex-col text-ft-text dark:text-ft-text-dark'>
            <p className='my-2 text-xl'>Monto: <span className='font-bold'>$ {amount}</span></p>
            <p className='my-2 text-xl'>Detalle: <span className='font-bold'>{detail}</span></p>
            <p className='my-2 text-xl'>Fecha: <span className='font-bold'>{date.slice(0, 10)}</span></p>
            <p className='my-2 text-xl'>Forma de pago: <span className='font-bold'>{wayToPayName}</span></p>
            {status && (
              <p className='my-2 flex items-center gap-2 text-xl'>
                Estado: <ButtonsTable value={status} />
              </p>
            )}
          </div>
        </ModalView>
      </section>

      <section className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
        <UiCard className='p-5'>
          <h2 className='mb-4 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>Proyecciones a 3 meses</h2>
          <div className='space-y-3'>
            {projections.map((proj, index) => (
              <div key={index} className='flex items-center justify-between border-b border-ft-border pb-2 last:border-0 dark:border-ft-border-dark'>
                <span className='text-ft-text-muted dark:text-ft-text-muted-dark'>{proj.month}</span>
                <span className={`font-bold ${proj.projectedBalance >= 0 ? 'text-ft-success dark:text-ft-success-dark' : 'text-ft-danger dark:text-ft-danger-dark'}`}>
                  ${proj.projectedBalance.toFixed(2)}
                </span>
              </div>
            ))}
            {projections.length === 0 && (
              <p className='text-ft-text-muted dark:text-ft-text-muted-dark'>No hay datos suficientes para proyectar.</p>
            )}
          </div>
        </UiCard>

        <UiCard className='p-5'>
          <h2 className='mb-4 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>Notificaciones inteligentes</h2>
          <div className='max-h-60 space-y-3 overflow-y-auto'>
            {notifications.map((notif, index) => (
              <div
                key={index}
                className={`rounded-md border-l-4 p-3 ${
                  notif.type === 'alert'
                    ? 'border-ft-danger bg-ft-danger/10'
                    : notif.type === 'warning'
                      ? 'border-ft-warning bg-ft-warning/10'
                      : 'border-ft-primary bg-ft-primary/10'
                }`}
              >
                <p className='text-sm text-ft-text dark:text-ft-text-dark'>{notif.message}</p>
              </div>
            ))}
            {notifications.length === 0 && (
              <p className='text-ft-text-muted dark:text-ft-text-muted-dark'>No hay notificaciones nuevas.</p>
            )}
          </div>
        </UiCard>

        <NotificationSettings />
      </section>

      <section>
        <UiCard className='flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h2 className='font-medium text-ft-text dark:text-ft-text-dark'>Total ahorrado en el dashboard</h2>
            <p className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Mostrar la suma de tus wallets convertida a ARS.</p>
            {showSavingsTotal && savingsConversionWarning && (
              <p className='mt-2 text-sm text-ft-warning dark:text-ft-warning-dark'>{savingsConversionWarning}</p>
            )}
          </div>
          <label className='flex shrink-0 items-center gap-2 text-ft-text dark:text-ft-text-dark'>
            <input
              type='checkbox'
              className='h-5 w-5 rounded border-ft-border accent-ft-primary dark:border-ft-border-dark'
              checked={showSavingsTotal}
              disabled={prefsLoading}
              onChange={(event) => toggleSavingsTotal(event.target.checked)}
            />
            Mostrar total
          </label>
        </UiCard>
      </section>
    </div>
  )
}
