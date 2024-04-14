import { Link } from 'react-router-dom'
import { ExpensesIcon, IncomesIcon } from '../partials/Icons'

export function Home () {
  return (
    <>
      <nav className='w-1/2 mx-auto inset-x-0 my-4 rounded-full absolute shadow dark:bg-slate-700/20'>
        <ul className='flex mx-auto text-center justify-center w-full py-1'>
          <li className='py-1'><Link className='w-36 text-base dark:text-slate-50 dark:hover:text-green-500 hover:font-semibold'>Inicio</Link></li>
          <li className='py-1'><Link className='w-36 text-base dark:text-slate-50 dark:hover:text-green-500 hover:font-semibold'>Sign in</Link></li>
          <li className='py-1'><Link className='w-36 text-base dark:text-slate-50 dark:hover:text-green-500 hover:font-semibold'>Sign up</Link></li>
        </ul>
      </nav>
      <main className='min-h-screen w-full'>
        <section className='mb-2'>
          <div className='mx-auto max-w-screen-xl px-4 py-4 sm:px-3 sm:py-6 lg:px-4 lg:py-8'>
            <div className='grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16'>
              <div className='relative h-64 overflow-hidden rounded-lg sm:h-80 lg:order-last lg:h-full'>
                <img
                  alt='Imagen dashboard balance'
                  src='../../img/dash.webp'
                  className='absolute inset-0 h-full w-full object-contain'
                />
              </div>
              <div className='lg:py-24'>
                <h2 className='text-3xl font-bold sm:text-4xl'>Obtén un balance de tus ingresos y egresos</h2>

                <p className='mt-4 dark:text-gray-400'>
                  Visualiza de manera rápida los ingresos, egresos totales y balance del mes en una pantalla principal
                  como también los últimos movimientos realizados
                </p>

                <Link
                  href='/sign-up'
                  className='mt-8 inline-block rounded bg-green-600 px-12 py-3 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring focus:ring-yellow-400'
                >
                  Crear cuenta
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className='bg-slate-800/20 text-white mb-8'>
          <div className='mx-auto max-w-screen-xl lg:flex lg:h-64 lg:items-center'>
            <div className='mx-auto max-w-3xl text-center'>
              <h1
                className='bg-gradient-to-r from-green-300 via-green-500 to-emerald-600 bg-clip-text text-3xl font-extrabold text-transparent sm:text-5xl'
              >
                Nuestro objetivo
              </h1>

              <p className='mx-auto mt-4 max-w-4xl sm:text-xl/relaxed'>
                Llevar un control de los gastos e ingresos mensuales de una persona que se maneja con distintos tipos de dinero,
                es decir que sus gastos sean con dinero digital o físico como también si se maneja con varias cuentas bancarias
                o billeteras virtuales
              </p>
            </div>
          </div>
        </section>
        <section className='text-white'>
          <div className='mx-auto max-w-screen-xl'>
            <div className='mx-auto max-w-lg text-center'>
              <h2 className='text-3xl font-bold sm:text-4xl text-slate-950 dark:text-slate-50'>Principales funciones</h2>
            </div>
            <div className='mt-2 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-2'>
              <article
                className='block rounded-xl border my-4 border-gray-800 p-8 shadow-xl transition hover:border-emerald-500/10 hover:shadow-emerald-500/10'
              >
                <IncomesIcon classIcon='w-8 h-8 bg-stroke-green-500 dark:stroke-green-600' />
                <h2 className='mt-4 text-xl font-bold text-white'>Gestión de ingresos</h2>

                <p className='mt-1 text-sm text-gray-300'>
                  Agregar, editar, eliminar, visualizar ingresos realizados durante el mes.
                </p>
              </article>
              <article
                className='block my-4 rounded-xl border border-gray-800 p-8 shadow-xl transition hover:border-emerald-500/10 hover:shadow-emerald-500/10'
              >
                <ExpensesIcon classIcon='w-8 h-8 bg-stroke-red-500 dark:stroke-red-600' />

                <h2 className='mt-4 text-xl font-bold text-white'>Gestión de egresos</h2>

                <p className='mt-1 text-sm text-gray-300'>
                  Agregar, editar, eliminar, visualizar gastos realizados durante el mes.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
