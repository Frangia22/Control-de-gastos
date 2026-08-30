import ReactApexChart from 'react-apexcharts'
import tokens from '../design-system/tokens.json'
import { Card } from './ui/Card'

function resolveChartMode () {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function ExpenseCategoryChart ({ data }) {
  const chartData = Array.isArray(data) ? data : (data?.data || [])
  const series = chartData.map(item => Number(item.amount))
  const labels = chartData.map(item => item.category)
  const mode = resolveChartMode()
  const palette = mode === 'dark' ? tokens.chart.paletteDark : tokens.chart.palette
  const textColor = mode === 'dark' ? tokens.color.text.dark : tokens.color.text.light

  const options = {
    chart: {
      type: 'donut',
      background: 'transparent'
    },
    labels,
    colors: palette,
    title: {
      text: 'Gastos por categoría',
      align: 'center',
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
            show: true,
            total: {
              show: true,
              label: 'Total',
              formatter: function (w) {
                return w.globals.seriesTotals.reduce((a, b) => a + b, 0).toLocaleString('es-AR')
              }
            }
          }
        }
      }
    },
    theme: {
      mode
    },
    dataLabels: {
      enabled: false
    },
    legend: {
      position: 'bottom',
      labels: {
        colors: textColor
      }
    },
    tooltip: {
      theme: mode,
      y: {
        formatter: function (val) {
          return '$ ' + val.toLocaleString('es-AR')
        }
      }
    }
  }

  return (
    <Card className={`w-full p-4 ${chartData.length > 0 ? '' : 'min-h-[320px]'}`}>
      <h2 className='sr-only'>Gastos por categoría</h2>
      {chartData.length > 0
        ? (
          <ReactApexChart
            options={options}
            series={series}
            type='donut'
            height={320}
            aria-label='Gráfico de gastos por categoría'
          />
          )
        : (
          <div className='flex h-full min-h-[280px] items-center justify-center text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            No hay datos para mostrar
          </div>
          )}
    </Card>
  )
}
