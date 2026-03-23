import { Link } from 'react-router-dom'
import { ArrowLeftIcon, LockClosedIcon } from '@heroicons/react/24/outline'

export function Forbidden () {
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
      <div className='absolute top-1/4 right-1/3 w-80 h-80 rounded-full bg-red-500/5 blur-3xl pointer-events-none' />
      <div className='absolute bottom-1/4 left-1/3 w-72 h-72 rounded-full bg-green-500/5 blur-3xl pointer-events-none' />

      <div className='relative flex flex-col items-center text-center max-w-lg'>
        {/* Icon badge */}
        <div className='relative mb-6'>
          <div className='absolute inset-0 rounded-full bg-red-500/10 blur-xl' />
          <div className='relative w-20 h-20 rounded-full border border-red-500/20 bg-slate-900 flex items-center justify-center'>
            <LockClosedIcon className='w-9 h-9 text-red-400' />
          </div>
        </div>

        {/* Illustration */}
        <div className='relative mb-8 w-52 sm:w-64'>
          <div className='absolute inset-0 rounded-full bg-red-500/5 blur-2xl' />
          <img
            src='/img/403Forbidden.svg'
            alt='Acceso denegado'
            className='relative w-full h-auto opacity-90'
          />
        </div>

        {/* Copy */}
        <p className='text-xs font-semibold uppercase tracking-widest text-red-400 mb-3'>
          Error 403
        </p>
        <h1 className='text-3xl sm:text-4xl font-extrabold text-slate-50 tracking-tight mb-4'>
          Acceso{' '}
          <span className='bg-gradient-to-r from-red-400 to-orange-300 bg-clip-text text-transparent'>
            denegado
          </span>
        </h1>
        <p className='text-slate-400 mb-8 leading-relaxed'>
          No tenés permisos para acceder a esta sección.
          Contactá al administrador si creés que es un error.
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
