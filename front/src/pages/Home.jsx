import { useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/useAuth'
import {
  ChartBarIcon,
  BanknotesIcon,
  BuildingLibraryIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  FingerPrintIcon,
  SparklesIcon,
  SunIcon,
} from '@heroicons/react/24/outline'
import './homeReveal.css'

// ─── Data ─────────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: SparklesIcon,
    title: 'MCP',
    description: 'Conectá Grok con la URL pública y un token. Sin otra cuenta.',
    gradient: 'from-green-400/20 to-emerald-500/5',
  },
  {
    icon: FingerPrintIcon,
    title: 'Ingreso con huella',
    description: 'La próxima vez entrá con la huella, el rostro o el PIN de este dispositivo.',
    gradient: 'from-emerald-500/20 to-teal-600/5',
  },
  {
    icon: BanknotesIcon,
    title: 'Multi-moneda',
    description: 'Cuentas en pesos y dólares, con el total convertido a pesos.',
    gradient: 'from-green-500/20 to-emerald-600/5',
  },
  {
    icon: BuildingLibraryIcon,
    title: 'Ahorros',
    description: 'Lo que guardás queda aparte de los gastos del mes.',
    gradient: 'from-teal-500/20 to-green-600/5',
  },
  {
    icon: ChartBarIcon,
    title: 'Presupuestos',
    description: 'Un límite por categoría y cuánto llevás gastado del mes.',
    gradient: 'from-emerald-400/20 to-green-600/5',
  },
  {
    icon: SunIcon,
    title: 'Tema',
    description: 'Claro, oscuro o el del sistema. Se recuerda en este dispositivo.',
    gradient: 'from-green-500/15 to-emerald-600/5',
  },
]

const STEPS = [
  {
    number: '01',
    title: 'Crea tu cuenta',
    description: 'Registro rápido en menos de un minuto. Sin tarjeta requerida.',
  },
  {
    number: '02',
    title: 'Agrega movimientos',
    description: 'Registra ingresos y gastos con categoría, monto y método de pago.',
  },
  {
    number: '03',
    title: 'Visualiza tu balance',
    description: 'Gráficos y resumen mensual para tomar decisiones financieras inteligentes.',
  },
]

// ─── Session-aware calls to action ────────────────────────────────────────────

// Someone already signed in has no use for "Iniciar sesión" or "Crear cuenta":
// every call to action becomes a way into the app instead.
const useSignedIn = () => Boolean(useContext(AuthContext).token)

const PANEL_PATH = '/dashboard'

// ─── Navbar ───────────────────────────────────────────────────────────────────

const Navbar = () => {
  const signedIn = useSignedIn()
  const primaryClass = 'flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-lg shadow-green-900/30 hover:bg-green-500 hover:-translate-y-0.5 transition-all duration-200 sm:px-4'

  return (
    <header className='fixed top-0 inset-x-0 z-50'>
      <div className='mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8'>
        <nav className='mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/75 backdrop-blur-xl px-4 py-3 shadow-lg shadow-black/20 sm:px-5'>
          <Link to='/' className='flex shrink-0 items-center gap-2.5 group'>
            <div className='relative'>
              <div className='absolute inset-0 rounded-lg bg-green-500/20 blur-md group-hover:bg-green-500/35 transition-all duration-300' />
              <img src='/wallet.svg' alt='FinanceTracking logo' className='relative w-8 h-8' />
            </div>
            {/* The wordmark leaves room for both buttons on narrow phones. */}
            <span className='hidden min-[480px]:inline font-bold text-slate-50 text-lg tracking-tight'>
              Finance<span className='text-green-400'>Tracking</span>
            </span>
          </Link>

          <div className='hidden md:flex items-center gap-8'>
            <a href='#features' className='text-sm text-slate-400 hover:text-slate-50 transition-colors duration-200'>
              Características
            </a>
            <a href='#how-it-works' className='text-sm text-slate-400 hover:text-slate-50 transition-colors duration-200'>
              Cómo funciona
            </a>
          </div>

          {signedIn
            ? (
              <Link to={PANEL_PATH} className={primaryClass}>
                Ir al panel
                <ArrowRightIcon className='w-3.5 h-3.5' />
              </Link>
              )
            : (
              <div className='flex items-center gap-3 sm:gap-4'>
                <Link to='/sign-in' className='whitespace-nowrap text-sm text-slate-300 hover:text-slate-50 transition-colors duration-200'>
                  Iniciar sesión
                </Link>
                <Link to='/sign-up' className={`${primaryClass} whitespace-nowrap`}>
                  Crear cuenta
                  <ArrowRightIcon className='hidden sm:block w-3.5 h-3.5' />
                </Link>
              </div>
              )}
        </nav>
      </div>
    </header>
  )
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

const HeroSection = () => {
  const signedIn = useSignedIn()

  return (
    <section className='relative overflow-hidden pt-24'>
      {/* Background */}
      <div className='absolute inset-0 bg-slate-950'>
        <div
          className='absolute inset-0 opacity-30'
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className='absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-green-500/10 blur-3xl pointer-events-none' />
        <div className='absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full bg-emerald-600/5 blur-3xl pointer-events-none' />
      </div>

      <div className='relative mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full'>
        <div className='flex w-full min-w-0 flex-col items-center gap-12 lg:grid lg:grid-cols-2 lg:gap-16'>
          {/* Copy */}
          <div className='w-full min-w-0 max-w-xl'>
            <div className='inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1.5 mb-6'>
              <SparklesIcon className='w-3.5 h-3.5 text-green-400' />
              <span className='text-xs font-semibold text-green-400 tracking-widest uppercase'>
                Control financiero personal
              </span>
            </div>

            <h1 className='text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight text-slate-50 mb-6'>
              Toma el control de{' '}
              <span className='bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent'>
                tus finanzas
              </span>
            </h1>

            <p className='m-0 mb-6 text-lg text-slate-200 leading-relaxed'>
              Pesos y dólares, ahorros y presupuestos del mes. Entrá con tu huella y conectá Grok por MCP.
            </p>

            <div className='mb-8 flex max-w-full flex-wrap gap-2'>
              {FEATURES.map(({ title }) => (
                <span key={title} className='rounded-full border border-white/15 px-3 py-1.5 text-sm text-slate-50'>
                  {title}
                </span>
              ))}
            </div>

            <div className='flex flex-col sm:flex-row gap-3'>
              <Link
                to={signedIn ? PANEL_PATH : '/sign-up'}
                className='flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-green-900/40 hover:bg-green-500 hover:-translate-y-0.5 transition-all duration-200'
              >
                {signedIn ? 'Ir al panel' : 'Comenzar gratis'}
                <ArrowRightIcon className='w-4 h-4' />
              </Link>
              <a
                href='#how-it-works'
                className='flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-6 py-3.5 text-sm font-semibold text-slate-300 hover:border-slate-600 hover:text-slate-50 transition-all duration-200'
              >
                Ver cómo funciona
              </a>
            </div>
            {!signedIn && (
              <p className='m-0 mt-4 text-sm text-slate-400'>
                ¿Ya tenés cuenta?{' '}
                <Link to='/sign-in' className='font-semibold text-green-400 underline underline-offset-4 hover:text-green-300'>
                  Iniciar sesión
                </Link>
              </p>
            )}
          </div>

          {/* Dashboard preview */}
          <div className='relative lg:h-[480px] flex items-center justify-center'>
            <div className='absolute inset-0 rounded-3xl bg-green-500/10 blur-3xl scale-90 pointer-events-none' />
            <div className='relative rounded-2xl p-px bg-gradient-to-br from-green-500/40 via-emerald-500/20 to-transparent shadow-2xl shadow-green-900/30'>
              <div className='rounded-2xl overflow-hidden bg-slate-900'>
                <img
                  src='/img/dash.webp'
                  alt='Dashboard balance - vista previa de ingresos y egresos'
                  className='w-full h-full object-cover block'
                  fetchpriority='high'
                  width='800'
                  height='500'
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-slate-950 to-transparent pointer-events-none' />
    </section>
  )
}

// ─── Features ─────────────────────────────────────────────────────────────────

const FeaturesSection = () => (
  <section id='features' className='relative bg-slate-950 pt-10 pb-24'>
    <div className='mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8'>
      <div className='text-center mb-16'>
        <p className='text-xs font-semibold uppercase tracking-widest text-green-500 mb-3'>
          Características
        </p>
        <h2 className='text-3xl sm:text-4xl font-extrabold text-slate-50 tracking-tight'>
          Todo lo que necesitas para{' '}
          <span className='bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent'>
            ordenar tus finanzas
          </span>
        </h2>
        <p className='m-0 mt-4 text-slate-400 max-w-xl mx-auto'>
          Cada una está en su propia pantalla.
        </p>
      </div>

      <div className='flex flex-col sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4'>
        {FEATURES.map(({ icon: Icon, title, description, gradient }) => (
          <div
            key={title}
            className='ft-reveal group relative rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-6 hover:border-green-500/30 hover:-translate-y-1 transition-all duration-300 overflow-hidden'
          >
            <div
              className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
            />
            <div className='relative'>
              <div className='mb-4 inline-flex rounded-xl border border-green-500/20 bg-green-500/10 p-2.5'>
                <Icon className='w-5 h-5 text-green-400' />
              </div>
              <h3 className='m-0 mb-2 font-semibold text-slate-50'>{title}</h3>
              <p className='m-0 text-sm text-slate-400 leading-relaxed'>{description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
)

// ─── How it Works ─────────────────────────────────────────────────────────────

const HowItWorksSection = () => (
  <section id='how-it-works' className='relative py-24'>
    <div className='absolute inset-0 bg-slate-900/40'>
      <div
        className='absolute inset-0 opacity-20'
        style={{
          backgroundImage:
            'linear-gradient(rgba(16,185,129,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.07) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
    </div>

    <div className='relative mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8'>
      <div className='ft-reveal-block text-center mb-16'>
        <p className='text-xs font-semibold uppercase tracking-widest text-green-500 mb-3'>
          Proceso
        </p>
        <h2 className='text-3xl sm:text-4xl font-extrabold text-slate-50 tracking-tight'>
          Empieza en{' '}
          <span className='bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent'>
            3 simples pasos
          </span>
        </h2>
      </div>

      <div className='flex flex-col md:grid md:grid-cols-3 gap-8 relative'>
        {/* Connector line — desktop only */}
        <div className='hidden md:block absolute top-10 left-[calc(16.67%+1rem)] right-[calc(16.67%+1rem)] h-px bg-gradient-to-r from-green-500/20 via-green-500/50 to-green-500/20' />

        {STEPS.map(({ number, title, description }) => (
          <div key={number} className='ft-reveal-block relative flex flex-col items-center text-center'>
            <div className='relative mb-6 z-10'>
              <div className='absolute inset-0 rounded-full bg-green-500/20 blur-lg' />
              <div className='relative w-20 h-20 rounded-full border border-green-500/30 bg-slate-950 flex items-center justify-center'>
                <span className='text-2xl font-black text-green-400'>{number}</span>
              </div>
            </div>
            <div className='rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-sm p-6 w-full hover:border-green-500/20 transition-all duration-300'>
              <div className='flex items-center gap-2 justify-center mb-3'>
                <CheckCircleIcon className='w-4 h-4 text-green-500 shrink-0' />
                <h3 className='font-semibold text-slate-50 mb-0'>{title}</h3>
              </div>
              <p className='text-sm text-slate-400 leading-relaxed'>{description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
)

// ─── Preview ──────────────────────────────────────────────────────────────────

const PreviewSection = () => (
  <section className='bg-slate-950 py-24'>
    <div className='mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8'>
      <div className='ft-reveal-block text-center mb-16'>
        <p className='text-xs font-semibold uppercase tracking-widest text-green-500 mb-3'>
          Vista previa
        </p>
        <h2 className='text-3xl sm:text-4xl font-extrabold text-slate-50 tracking-tight'>
          Una interfaz pensada para{' '}
          <span className='bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent'>
            la claridad
          </span>
        </h2>
        <p className='mt-4 text-slate-400 max-w-lg mx-auto'>
          Diseño limpio que prioriza la información que importa. Disponible en escritorio y móvil.
        </p>
      </div>

      <div className='flex flex-col lg:grid lg:grid-cols-5 gap-8 items-center'>
        {/* Desktop preview */}
        <div className='ft-reveal-block lg:col-span-3 relative'>
          <div className='absolute -inset-4 rounded-3xl bg-green-500/5 blur-2xl pointer-events-none' />
          <div className='relative rounded-2xl p-px bg-gradient-to-br from-green-500/30 via-emerald-500/10 to-transparent'>
            <div className='rounded-2xl overflow-hidden bg-slate-900 shadow-2xl'>
              <div className='flex items-center gap-1.5 px-4 py-3 border-b border-white/5 bg-slate-800/50'>
                <div className='w-3 h-3 rounded-full bg-red-500/60' />
                <div className='w-3 h-3 rounded-full bg-yellow-500/60' />
                <div className='w-3 h-3 rounded-full bg-green-500/60' />
                <div className='ml-4 h-4 rounded bg-slate-700/50 w-32' />
              </div>
              <img src='/img/dash.webp' alt='Dashboard de control de finanzas - versión escritorio' className='w-full object-cover' loading='lazy' width='800' height='500' />
            </div>
          </div>
          <div className='absolute -bottom-3 -right-3 rounded-xl border border-green-500/20 bg-slate-900/80 backdrop-blur-sm px-3 py-2'>
            <p className='text-xs font-medium text-green-400 mb-0'>Versión Escritorio</p>
          </div>
        </div>

        {/* Mobile preview */}
        <div className='ft-reveal-block lg:col-span-2 flex justify-center'>
          <div className='relative w-60'>
            <div className='absolute -inset-4 rounded-3xl bg-emerald-500/5 blur-2xl pointer-events-none' />
            <div className='relative rounded-[2rem] p-px bg-gradient-to-b from-green-400/30 to-emerald-600/10 shadow-2xl shadow-green-900/20'>
              <div className='rounded-[2rem] overflow-hidden bg-slate-900'>
                <div className='h-6 bg-slate-800/80 flex items-center justify-center'>
                  <div className='w-16 h-3 rounded-full bg-slate-700' />
                </div>
                <img src='/img/mobile.webp' alt='Dashboard de finanzas - versión móvil' className='w-full object-cover' loading='lazy' width='390' height='700' />
              </div>
            </div>
            <div className='absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-green-500/20 bg-slate-900/80 backdrop-blur-sm px-3 py-2'>
              <p className='text-xs font-medium text-green-400 mb-0'>Versión Móvil</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
)

// ─── CTA Final ────────────────────────────────────────────────────────────────

const CtaSection = () => (
  <section className='relative py-24'>
    <div className='absolute inset-0 bg-gradient-to-br from-green-900/40 via-slate-900 to-emerald-900/30' />
    <div className='absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent' />
    <div className='absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-px bg-gradient-to-r from-transparent via-green-500/30 to-transparent' />

    <div className='relative mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8 text-center'>
      <div className='ft-reveal-block mx-auto max-w-2xl'>
        <div className='inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1.5 mb-6'>
          <SparklesIcon className='w-3.5 h-3.5 text-green-400' />
          <span className='text-xs font-semibold text-green-400 tracking-widest uppercase'>
            Completamente gratuito
          </span>
        </div>

        <h2 className='text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-50 tracking-tight mb-6 leading-[1.1]'>
          ¿Listo para ordenar{' '}
          <span className='bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent'>
            tus finanzas?
          </span>
        </h2>

        <p className='text-lg text-slate-400 mb-10 max-w-lg mx-auto'>
          Únete y empieza a llevar el control de tus ingresos y gastos hoy mismo.
          Sin costo, sin complicaciones.
        </p>

        <div className='flex flex-col sm:flex-row gap-3 justify-center'>
          <Link
            to='/sign-up'
            className='flex items-center justify-center gap-2 rounded-xl bg-green-600 px-8 py-4 text-base font-semibold text-white shadow-2xl shadow-green-900/50 hover:bg-green-500 hover:-translate-y-0.5 transition-all duration-200'
          >
            Crear cuenta gratuita
            <ArrowRightIcon className='w-4 h-4' />
          </Link>
          <Link
            to='/sign-in'
            className='flex items-center justify-center rounded-xl border border-slate-600 bg-slate-800/50 px-8 py-4 text-base font-semibold text-slate-300 hover:border-slate-500 hover:text-slate-50 transition-all duration-200'
          >
            Ya tengo cuenta
          </Link>
        </div>
      </div>
    </div>
  </section>
)

// ─── Footer ───────────────────────────────────────────────────────────────────

const Footer = () => {
  const signedIn = useSignedIn()

  return (
    <footer className='border-t border-white/5 bg-slate-950 py-10'>
      <div className='mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col sm:flex-row items-center justify-between gap-6'>
          <Link to='/' className='flex items-center gap-2'>
            <img src='/wallet.svg' alt='FinanceTracking logo' className='w-7 h-7' />
            <span className='font-bold text-slate-300 tracking-tight'>
              Finance<span className='text-green-400'>Tracking</span>
            </span>
          </Link>

          <nav className='flex items-center gap-6'>
            {signedIn
              ? (
                <Link to={PANEL_PATH} className='text-sm text-slate-500 hover:text-slate-300 transition-colors'>
                  Ir al panel
                </Link>
                )
              : (
                <>
                  <Link to='/sign-in' className='text-sm text-slate-500 hover:text-slate-300 transition-colors'>
                    Iniciar sesión
                  </Link>
                  <Link to='/sign-up' className='text-sm text-slate-500 hover:text-slate-300 transition-colors'>
                    Crear cuenta
                  </Link>
                </>
                )}
          </nav>

          <p className='text-sm text-slate-600'>
            &copy; {new Date().getFullYear()} FinanceTracking. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}

// ─── Home (Orquestador) ───────────────────────────────────────────────────────

export function Home() {
  const { token, verifyExpirationToken } = useContext(AuthContext)
  const signedIn = Boolean(token)

  useEffect(() => {
    if (token) verifyExpirationToken(token)
  }, [token, verifyExpirationToken])

  return (
    <div className='min-h-screen bg-slate-950 text-slate-50'>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PreviewSection />
      {!signedIn && <CtaSection />}
      <Footer />
    </div>
  )
}
