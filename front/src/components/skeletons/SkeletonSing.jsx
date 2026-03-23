import { Link } from 'react-router-dom'
import {
  ChartBarIcon,
  ShieldCheckIcon,
  DevicePhoneMobileIcon,
} from '@heroicons/react/24/outline'

const TRUST_ITEMS = [
  { icon: ShieldCheckIcon, text: 'Tus datos, siempre seguros' },
  { icon: ChartBarIcon, text: 'Balance mensual en tiempo real' },
  { icon: DevicePhoneMobileIcon, text: 'Disponible en móvil y escritorio' },
]

export function SkeletonSign ({ children }) {
  return (
    <div className='min-h-screen bg-slate-950 flex'>
      {/* ── Left branding panel ──────────────────────────────── */}
      <div className='hidden lg:flex lg:w-[480px] xl:w-[520px] shrink-0 relative flex-col justify-between p-12 overflow-hidden'>
        {/* Background */}
        <div className='absolute inset-0 bg-slate-900'>
          <div
            className='absolute inset-0 opacity-20'
            style={{
              backgroundImage:
                'radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className='absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-green-500/10 blur-3xl pointer-events-none' />
          <div className='absolute bottom-1/4 right-0 w-60 h-60 rounded-full bg-emerald-600/8 blur-3xl pointer-events-none' />
        </div>

        {/* Separator line */}
        <div className='absolute top-0 right-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent' />

        {/* Logo */}
        <Link to='/' className='relative flex items-center gap-2.5 group w-fit'>
          <div className='relative'>
            <div className='absolute inset-0 rounded-lg bg-green-500/20 blur-md group-hover:bg-green-500/30 transition-all duration-300' />
            <img src='/wallet.svg' alt='FinanceTracking logo' className='relative w-9 h-9' />
          </div>
          <span className='font-bold text-slate-50 text-xl tracking-tight'>
            Finance<span className='text-green-400'>Tracking</span>
          </span>
        </Link>

        {/* Main copy */}
        <div className='relative'>
          <p className='text-xs font-semibold uppercase tracking-widest text-green-500 mb-4'>
            Control financiero personal
          </p>
          <h2 className='text-3xl xl:text-4xl font-extrabold text-slate-50 leading-tight tracking-tight mb-4'>
            Ordena tus finanzas,{' '}
            <span className='bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent'>
              toma el control
            </span>
          </h2>
          <p className='text-slate-400 leading-relaxed mb-8 text-sm xl:text-base'>
            Ingresos, egresos, balance mensual y múltiples cuentas en una sola app.
          </p>

          {/* Trust items */}
          <ul className='space-y-3'>
            {TRUST_ITEMS.map(({ icon: Icon, text }) => (
              <li key={text} className='flex items-center gap-3'>
                <div className='flex-shrink-0 w-8 h-8 rounded-lg border border-green-500/20 bg-green-500/10 flex items-center justify-center'>
                  <Icon className='w-4 h-4 text-green-400' />
                </div>
                <span className='text-sm text-slate-300'>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Dashboard preview thumbnail */}
        <div className='relative'>
          <div className='absolute -inset-2 rounded-2xl bg-green-500/5 blur-xl pointer-events-none' />
          <div className='relative rounded-xl p-px bg-gradient-to-br from-green-500/20 to-transparent overflow-hidden'>
            <img
              src='/img/dash.webp'
              alt='Vista previa del dashboard'
              className='w-full rounded-xl object-cover opacity-80'
            />
            <div className='absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent rounded-xl' />
          </div>
        </div>
      </div>

      {/* ── Right form panel ─────────────────────────────────── */}
      <div className='flex-1 relative flex items-center justify-center p-4 sm:p-8'>
        {/* Background */}
        <div className='absolute inset-0 bg-slate-950'>
          <div
            className='absolute inset-0 opacity-20'
            style={{
              backgroundImage:
                'radial-gradient(rgba(148,163,184,0.10) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className='absolute top-1/4 right-1/4 w-72 h-72 rounded-full bg-green-500/5 blur-3xl pointer-events-none' />
        </div>

        <div className='relative w-full max-w-sm'>
          {/* Mobile logo */}
          <Link to='/' className='lg:hidden flex items-center gap-2 justify-center mb-8'>
            <img src='/wallet.svg' alt='Logo' className='w-7 h-7' />
            <span className='font-bold text-slate-50 text-lg tracking-tight'>
              Finance<span className='text-green-400'>Tracking</span>
            </span>
          </Link>

          {children}
        </div>
      </div>
    </div>
  )
}
