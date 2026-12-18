import { useTotalsHidden } from './ui/TotalVisibility'
import ReactApexChart from 'react-apexcharts'
import { formatMoney } from '../helpers/movementFormat'
import tokens from '../design-system/tokens.json'
import { Card } from './ui/Card'

function resolveChartMode () {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

type Category = { category?: string; amount?: number }

export function ExpenseCategoryChart ({ data }: { data: Category[] | { data?: Category[] } }) {
  const hidden = useTotalsHidden()
  const chartData = Array.isArray(data) ? data : (data?.data || [])
  const series = chartData.map(item => Number(item.amount))
  const labels = chartData.map(item => item.category ?? '')
  const mode = resolveChartMode()
  const palette = mode === 'dark' ? tokens.chart.paletteDark : tokens.chart.palette
  const textColor = mode === 'dark' ? tokens.color.text.dark : tokens.color.text.light

  const total = series.reduce((sum, value) => sum + (value || 0), 0)
  const formatArs = (amount: number) => hidden ? '••••••' : formatMoney(amount, 'ARS', undefined, { whole: true })
  const options = {
    chart: {
      type: 'donut' as const,
      background: 'transparent'
    },
    labels,
    colors: palette,
    title: {
      text: 'Gastos por categoría',
      align: 'center' as const,
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: textColor
      }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: !hidden,
            total: {
              show: true,
              label: 'Total',
              formatter: () => formatArs(total)
            }
          }
        }
      }
    },
    theme: {
      mode: mode as 'light' | 'dark'
    },
    dataLabels: {
      enabled: false
    },
    legend: {
      position: 'bottom' as const,
      labels: {
        colors: textColor
      }
    },
    tooltip: {
      theme: mode,
      y: {
        formatter: formatArs
      }
    }
  }

  return (
    <Card className={`w-full p-4 ${chartData.length > 0 ? '' : 'min-h-[320px]'}`}>
      <h2 className='sr-only'>Gastos por categoría</h2>
      {chartData.length > 0
        ? (
          <>
            <ReactApexChart
              key={hidden ? 'masked' : 'visible'}
              options={options}
              series={series}
              type='donut'
              height={320}
              aria-label='Gráfico de gastos por categoría'
            />
            <div className='mt-4 max-w-full overflow-x-auto'>
              <table className='w-full text-left text-sm'>
                <caption className='m-0 mb-2 text-left text-sm font-medium text-ft-text dark:text-ft-text-dark'>Gastos por categoría</caption>
                <thead>
                  <tr>
                    <th scope='col' className='py-2 pr-3 font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>Categoría</th>
                    <th scope='col' className='py-2 pr-3 font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>Monto</th>
                    <th scope='col' className='py-2 font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>Porcentaje</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((item) => {
                    const amount = Number(item.amount || 0)
                    const percent = total > 0 ? Math.round((amount / total) * 100) : 0
                    return (
                      <tr key={item.category} className='border-t border-ft-border dark:border-ft-border-dark'>
                        <th scope='row' className='py-2 pr-3 font-medium text-ft-text dark:text-ft-text-dark'>{item.category}</th>
                        <td className='py-2 pr-3 tabular-nums text-ft-text dark:text-ft-text-dark'>{formatArs(amount)}</td>
                        <td className='py-2 tabular-nums text-ft-text dark:text-ft-text-dark'>{percent}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
          )
        : (
          <div className='flex h-full min-h-[280px] items-center justify-center text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            No hay datos para mostrar
          </div>
          )}
    </Card>
  )
}
