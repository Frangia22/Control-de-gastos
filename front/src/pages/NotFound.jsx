import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

export function NotFound () {
  return (
    <div className='min-h-screen bg-slate-950 flex items-center justify-center px-4 relative overflow-hidden'>
      {/* Background */}
      <div
        className='absolute inset-0 opacity-20'
        style={{
          backgroundImage: 'radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className='absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-green-500/5 blur-3xl pointer-events-none' />
      <div className='absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-emerald-600/5 blur-3xl pointer-events-none' />

      <div className='relative flex flex-col items-center text-center max-w-lg'>
        {/* Illustration */}
        <div className='relative mb-8 w-56 sm:w-72'>
          <div className='absolute inset-0 rounded-full bg-green-500/5 blur-2xl' />
          <img
            src='/img/404Cat.svg'
            alt='Página no encontrada'
            className='relative w-full h-auto'
          />
        </div>

        {/* Copy */}
        <p className='text-xs font-semibold uppercase tracking-widest text-green-500 mb-3'>
          Error 404
        </p>
        <h1 className='text-3xl sm:text-4xl font-extrabold text-slate-50 tracking-tight mb-4'>
          Página{' '}
          <span className='bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent'>
            no encontrada
          </span>
        </h1>
        <p className='text-slate-400 mb-8 leading-relaxed'>
          La página que estás buscando no existe o fue movida.
          Volvé al inicio para continuar.
        </p>

        {/* CTA */}
        <Link
          to='/'
          className='flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-6 py-3 text-sm font-semibold text-slate-300 hover:border-green-500/40 hover:text-slate-50 transition-all duration-200'
        >
          <ArrowLeftIcon className='w-4 h-4' />
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
