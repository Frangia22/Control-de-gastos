import { useId } from 'react'
import { Link } from 'react-router-dom'
import type { PendingExpensesData } from '../../types/dashboard'

interface PendingExpensesProps {
  data: PendingExpensesData | null
  error: Error | null
  onRetry: () => void
}

const sectionClass = 'mt-6 min-h-32 max-w-full overflow-x-hidden rounded-2xl border border-ft-border bg-ft-surface text-ft-text dark:border-ft-border-dark dark:bg-ft-surface-dark dark:text-ft-text-dark'

function parseIsoDate (iso: string) {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

function formatLongDate (iso: string) {
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' }).format(parseIsoDate(iso))
}

function formatShortDate (iso: string) {
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(parseIsoDate(iso))
}

function formatMoney (amount: number, currencyCode: string) {
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: currencyCode || 'ARS',
      maximumFractionDigits: currencyCode === 'ARS' ? 0 : 2
    }).format(amount)
  } catch {
    return `${amount.toLocaleString('es-AR')} ${currencyCode}`
  }
}

export function PendingExpenses ({ data, error, onRetry }: PendingExpensesProps) {
  const headingId = useId()

  if (error) {
    return (
      <section aria-labelledby={headingId} className={sectionClass}>
        <div role='alert' className='px-5 py-4'>
          <h2 id={headingId} className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>Por pagar</h2>
          <p className='m-0 mt-2 text-sm'>No pudimos cargar tus pendientes</p>
          <button
            type='button'
            onClick={onRetry}
            className='mt-3 inline-flex min-h-touch items-center text-sm font-medium text-ft-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:text-ft-primary-dark'
          >
            Reintentar
          </button>
        </div>
      </section>
    )
  }

  if (!data) {
    return (
      <section aria-labelledby={headingId} aria-busy='true' className={`${sectionClass} before:!content-none`}>
        <div className='px-5 py-4'>
          <h2 id={headingId} className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>Por pagar</h2>
          <p className='m-0 mt-2 text-sm'>Cargando pendientes</p>
        </div>
      </section>
    )
  }

  const { summary } = data
  const unavailable = summary.conversionStatus === 'unavailable' || summary.totalArs == null
  const showTotal = summary.count > 0 && !unavailable
  const countLabel = summary.count === 1 ? '1 gasto por pagar' : `${summary.count} gastos por pagar`
  const overdueLabel = summary.overdueCount === 1 ? '1 atrasado' : `${summary.overdueCount} atrasados`
  const phrase = summary.count === 0
    ? ''
    : [
        countLabel,
        summary.oldestDate ? `El más antiguo: ${formatLongDate(summary.oldestDate)}` : '',
        summary.overdueCount > 0 ? overdueLabel : '',
        unavailable ? 'No pudimos calcular el total' : ''
      ].filter(Boolean).join('. ')

  return (
    <section aria-labelledby={headingId} className={sectionClass}>
      <Link
        to='/expense'
        className='block min-h-touch max-w-full px-5 py-4 text-ft-text no-underline dark:text-ft-text-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary'
      >
        <h2 id={headingId} className='m-0 text-sm font-medium text-ft-text-muted dark:text-ft-text-muted-dark'>Por pagar</h2>
        {summary.count === 0
          ? <p className='m-0 mt-2 text-base'>Todo al día</p>
          : (
            <>
              {showTotal && summary.totalArs != null && (
                <p className='m-0 mt-2 text-3xl font-semibold tabular-nums tracking-tight'>
                  {formatMoney(summary.totalArs, 'ARS')}
                </p>
              )}
              <p className='m-0 mt-1 text-sm'>{phrase}</p>
              <ul className='m-0 mt-3 list-none p-0'>
                {data.items.slice(0, 3).map((item) => (
                  <li key={item.id} className='flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-ft-border py-2 last:border-0 dark:border-ft-border-dark'>
                    <p className='m-0 min-w-0 flex-1 break-words text-sm font-medium'>{item.detail}</p>
                    <p className='m-0 shrink-0 text-sm tabular-nums'>
                      {formatShortDate(item.date)} {formatMoney(item.amount, item.currencyCode)}
                    </p>
                  </li>
                ))}
              </ul>
              <p className='m-0 inline-flex min-h-touch items-center text-sm font-medium text-ft-primary dark:text-ft-primary-dark'>Ver todos</p>
            </>
            )}
      </Link>
    </section>
  )
}
