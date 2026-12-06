import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const HIGHLIGHTS = [
  'Ingresos y egresos del mes en un solo lugar',
  'Ahorros por wallet y por moneda',
  'Consultas y registros desde tu asistente de IA'
]

function Wordmark ({ className = '' }: { className?: string }) {
  return (
    <Link
      to='/'
      className={`inline-flex min-h-touch w-fit items-center gap-2.5 rounded-ft-lg text-lg font-bold tracking-tight text-ft-text no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:text-ft-text-dark ${className}`}
    >
      <img src='/wallet.svg' alt='' className='h-8 w-8' />
      FinanceTracking
    </Link>
  )
}

/** Frame for sign-in, sign-up and password recovery: a hairline card on the theme surface. */
export function AuthShell ({ children }: { children: ReactNode }) {
  return (
    <div className='ft-app min-h-screen bg-ft-surface-muted text-ft-text dark:bg-ft-surface-muted-dark dark:text-ft-text-dark lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,32rem)_minmax(0,1fr)]'>
      <aside className='hidden flex-col justify-between gap-10 border-r border-ft-border bg-ft-surface p-10 dark:border-ft-border-dark dark:bg-ft-surface-dark lg:flex'>
        <Wordmark />
        <div>
          <p className='m-0 text-3xl font-semibold leading-tight tracking-tight'>Tu plata, clara y al día.</p>
          <ul className='m-0 mt-6 list-none space-y-3 p-0 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            {HIGHLIGHTS.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <img
          src='/img/dash.webp'
          alt='Vista previa del dashboard'
          className='w-full rounded-ft-xl border border-ft-border object-cover dark:border-ft-border-dark'
        />
      </aside>

      <main className='flex min-h-screen items-center justify-center px-4 py-8 sm:px-8'>
        <div className='w-full max-w-sm'>
          <Wordmark className='mb-6 lg:hidden' />
          <div className='rounded-ft-xl border border-ft-border bg-ft-surface p-6 dark:border-ft-border-dark dark:bg-ft-surface-dark sm:p-8'>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
