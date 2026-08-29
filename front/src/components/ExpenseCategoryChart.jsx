import ReactApexChart from 'react-apexcharts'

export function ExpenseCategoryChart ({ data }) {
  const chartData = Array.isArray(data) ? data : (data?.data || [])
  const series = chartData.map(item => Number(item.amount))
  const labels = chartData.map(item => item.category)

  const options = {
    chart: {
      type: 'donut',
      background: '#1e293b'
    },
    labels,
    title: {
      text: 'Gastos por Categoría',
      align: 'center',
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#f1f5f9'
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
                return w.globals.seriesTotals.reduce((a, b) => {
                  return a + b
                }, 0)
              }
            }
          }
        }
      }
    },
    theme: {
      mode: 'dark',
      palette: 'palette1'
    },
    dataLabels: {
      enabled: false
    },
    legend: {
      position: 'bottom'
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: function (val) {
          return '$ ' + val
        }
      }
    }
  }

  return (
    <article className={`w-full lg:w-[40%] p-2 bg-white dark:bg-[#1e293b] rounded-lg shadow-md my-4 ${chartData.length > 0 ? '' : 'h-[calc(100%-32px)]'}`}>
      {chartData.length > 0
        ? (
          <ReactApexChart
            options={options}
            series={series}
            type='donut'
            height={320}
          />
          )
        : (
          <div className='flex items-center justify-center h-full text-slate-500'>
            No hay datos para mostrar
          </div>
          )}
    </article>
  )
}
