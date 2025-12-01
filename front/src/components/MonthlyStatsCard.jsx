export function MonthlyStatsCard ({ stats }) {
  if (!stats) {
    return (
      <article className='rounded-lg w-full dark:bg-slate-800 bg-white p-6 my-4 shadow-md'>
        <h3 className='text-lg font-bold text-slate-900 dark:text-slate-100 mb-4'>Estadísticas del Mes</h3>
        <p className='text-slate-500 dark:text-slate-400'>Cargando...</p>
      </article>
    )
  }

  const { topCategory, topDay, savingsPercentage, categoryRanking } = stats

  // Calculate max amount for progress bars
  const maxAmount = categoryRanking.length > 0
    ? Math.max(...categoryRanking.map(cat => Number(cat.totalAmount)))
    : 0

  return (
    <article className='rounded-lg w-full dark:bg-slate-800 bg-white p-6 my-0 shadow-md'>
      <h3 className='text-lg font-bold text-slate-900 dark:text-slate-100 mb-6'>Estadísticas del Mes</h3>

      <div className='flex flex-col md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6'>
        {/* Categoría con más gasto */}
        <div className='bg-slate-100 dark:bg-slate-700/50 rounded-lg p-4'>
          <div className='flex items-center gap-2 mb-2'>
            <svg xmlns='http://www.w3.org/2000/svg' className='h-5 w-5 text-red-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
            </svg>
            <span className='text-sm font-medium text-slate-600 dark:text-slate-300'>Categoría Top</span>
          </div>
          <p className='text-xl font-bold text-slate-900 dark:text-slate-100'>{topCategory.categoryName}</p>
          <p className='text-sm text-slate-500 dark:text-slate-400 mb-0'>$ {Number(topCategory.totalAmount).toFixed(2)}</p>
        </div>

        {/* Día más gastador */}
        <div className='bg-slate-100 dark:bg-slate-700/50 rounded-lg p-4'>
          <div className='flex items-center gap-2 mb-2'>
            <svg xmlns='http://www.w3.org/2000/svg' className='h-5 w-5 text-orange-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' />
            </svg>
            <span className='text-sm font-medium text-slate-600 dark:text-slate-300'>Día Top</span>
          </div>
          <p className='text-xl font-bold text-slate-900 dark:text-slate-100'>
            {topDay.date ? new Date(topDay.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : 'N/A'}
          </p>
          <p className='text-sm text-slate-500 dark:text-slate-400 mb-0'>$ {Number(topDay.totalAmount).toFixed(2)}</p>
        </div>

        {/* Porcentaje de ahorro */}
        <div className='bg-slate-100 dark:bg-slate-700/50 rounded-lg p-4'>
          <div className='flex items-center gap-2 mb-2'>
            <svg xmlns='http://www.w3.org/2000/svg' className='h-5 w-5 text-green-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
            </svg>
            <span className='text-sm font-medium text-slate-600 dark:text-slate-300'>Ahorro</span>
          </div>
          <p className={`text-xl font-bold ${Number(savingsPercentage) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {savingsPercentage}%
          </p>
          <p className='text-sm text-slate-500 dark:text-slate-400 mb-0'>del total de ingresos</p>
        </div>
        {/* Ranking de categorías */}
        <div>
          <h4 className='text-md font-semibold text-slate-900 dark:text-slate-100 mb-3'>Ranking de Categorías</h4>
          <div className='space-y-3'>
            {categoryRanking.length > 0
              ? (
                  categoryRanking.map((category, index) => {
                    const percentage = maxAmount > 0 ? (Number(category.totalAmount) / maxAmount) * 100 : 0
                    return (
                      <div key={index} className='flex items-center gap-3'>
                        <span className='text-sm font-medium text-slate-600 dark:text-slate-400 w-4'>{index + 1}</span>
                        <div className='flex-1'>
                          <div className='flex justify-between items-center mb-1'>
                            <span className='text-sm font-medium text-slate-900 dark:text-slate-100'>{category.categoryName}</span>
                            <span className='text-sm text-slate-600 dark:text-slate-400'>$ {Number(category.totalAmount).toFixed(2)}</span>
                          </div>
                          <div className='w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2'>
                            <div
                              className='bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300'
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })
                )
              : (
                <p className='text-slate-500 dark:text-slate-400 text-sm'>No hay datos disponibles</p>
                )}
          </div>
        </div>
      </div>
    </article>
  )
}
