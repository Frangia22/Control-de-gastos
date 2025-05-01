import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/useAuth'

export function Home() {
  const pathname = window.location.pathname
  const { token, verifyExpirationToken } = useContext(AuthContext)
  if (!token || !verifyExpirationToken(token)) {
    window.localStorage.clear()
  }
  return (
    <>
      <nav className='w-full md:w-1/2 mx-auto inset-x-0 my-4 rounded-full absolute shadow bg-gray-200/40 dark:bg-slate-700/20'>
        <ul className='flex mx-auto text-center justify-evenly md:justify-center w-full py-1'>
          <li className='py-1 md:w-36'><Link className={'text-base text-gray-800 hover:text-green-600 dark:text-slate-50 dark:hover:text-green-500 hover:font-semibold' && pathname === '/' ? 'text-green-600 dark:text-green-500 font-bold' : ''} to='/'>Inicio</Link></li>
          <li className='py-1 md:w-36'><Link className='text-base text-gray-800 hover:text-green-600 dark:text-slate-50 dark:hover:text-green-500 hover:font-semibold' to='/sign-in'>Sign in</Link></li>
          <li className='py-1 md:w-36'><Link className='text-base text-gray-800 hover:text-green-600 dark:text-slate-50 dark:hover:text-green-500 hover:font-semibold' to='/sign-up'>Sign up</Link></li>
        </ul>
      </nav>
      <main className='min-h-screen w-full'>
        <section className='mb-2 mt-8 md:mt-12 lg:mt-auto'>
          <div className='mx-auto max-w-screen-xl px-4 py-4 sm:px-3 sm:py-6 md:px-4 md:py-8'>
            <div className='grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16'>
              <div className='relative h-40 overflow-hidden rounded-lg mt-[40px] lg:mt-0 sm:h-64 lg:order-last lg:h-full'>
                <img
                  alt='Imagen dashboard balance'
                  src='../../img/dash.webp'
                  className='absolute inset-0 size-[80%] mx-auto sm:size-[60%] lg:size-full object-contain'
                />
              </div>
              <div className='md:max-w-xl md:mx-auto lg:py-24'>
                <h2 className='text-3xl font-bold sm:text-4xl text-gray-900 dark:text-slate-50'>Obtén un balance de tus ingresos y egresos</h2>

                <p className='mt-4 dark:text-gray-400 text-gray-800'>
                  Visualiza de manera rápida los ingresos, egresos totales y balance del mes en una pantalla principal
                  como también los últimos movimientos realizados
                </p>

                <Link
                  to='/sign-up'
                  className='mt-8 block text-center md:inline-block rounded bg-green-600 px-12 py-3 text-sm font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring focus:ring-yellow-400'
                >
                  Crear cuenta
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className='bg-gray-300/40 dark:bg-slate-800/20 text-white mb-8'>
          <div className='mx-auto max-w-screen-xl flex h-72 lg:h-64 items-center'>
            <div className='mx-auto max-w-3xl text-center'>
              <h1
                className='bg-gradient-to-r from-green-300 via-green-500 to-emerald-600 bg-clip-text text-3xl font-extrabold text-transparent sm:text-5xl'
              >
                Nuestro objetivo
              </h1>

              <p className='mx-4 md:mx-auto mt-4 md:max-w-xl lg:max-w-4xl text-justify md:text-center sm:text-xl/relaxed'>
                Llevar un control de los gastos e ingresos mensuales de una persona que se maneja con distintos tipos de dinero,
                es decir que sus gastos sean con dinero digital o físico como también si se maneja con varias cuentas bancarias
                o billeteras virtuales
              </p>
            </div>
          </div>
        </section>
        <section className='mb-2'>
          <div className='mx-auto lg:max-w-screen-xl md:max-w-xl md:mx-auto px-4 py-4 sm:px-3 sm:py-6 lg:px-4 lg:py-8'>
            <div className='grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16'>
              <div className='relative h-64 overflow-hidden rounded-lg sm:h-80 lg:order-first lg:h-full'>
                <img
                  alt='Imagen versión mobile'
                  src='../../img/mobile.webp'
                  className='absolute inset-0 size-[80%] mx-auto lg:size-full object-contain'
                />
              </div>
              <div className='lg:py-24'>
                <h2 className='text-3xl font-bold sm:text-4xl dark:text-slate-50 text-gray-900'>Gestión de ingresos y egresos</h2>
                <p className='mt-4 dark:text-slate-300 text-slate-800'>
                  Agregar, editar, eliminar y visualizar ingresos y gastos mensuales
                </p>
              </div>
            </div>
          </div>
        </section>
        <footer className='bg-gray-300/40 dark:bg-slate-800/5 mb-0'>
          <div className='mx-auto max-w-screen-xl px-2 py-4 sm:px-3 lg:px-4'>
            <div className='sm:flex sm:items-center sm:justify-between'>
              <div className='flex justify-center text-teal-600 sm:justify-start'>
                <img className='w-10 h-10' src='../../wallet.svg' alt='Logo web' />
              </div>
              <p className='mt-4 text-center text-sm text-slate-900 dark:text-slate-300 lg:my-3 lg:text-right'>
                Copyright &copy; 2024. Derechos reservados
              </p>
            </div>
          </div>
        </footer>
      </main>
    </>
  )
}
