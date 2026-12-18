import { DashboardPreview } from '../components/DashboardPreview'
import { FinanceBrand } from '../components/shell/FinanceBrand'
import { useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/useAuth'
import {
  ChartBarIcon,
  BanknotesIcon,
  BuildingLibraryIcon,
  ArrowRightIcon,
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
  },
  {
    icon: FingerPrintIcon,
    title: 'Ingreso con huella',
    description: 'La próxima vez entrá con la huella, el rostro o el PIN de este dispositivo.',
  },
  {
    icon: BanknotesIcon,
    title: 'Multi-moneda',
    description: 'Cuentas en pesos y dólares, con el total convertido a pesos.',
  },
  {
    icon: BuildingLibraryIcon,
    title: 'Ahorros',
    description: 'Lo que guardás queda aparte de los gastos del mes.',
  },
  {
    icon: ChartBarIcon,
    title: 'Presupuestos',
    description: 'Un límite por categoría y cuánto llevás gastado del mes.',
  },
  {
    icon: SunIcon,
    title: 'Tema',
    description: 'Claro, oscuro o el del sistema. Se recuerda en este dispositivo.',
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
  const primaryClass = 'flex items-center gap-1.5 rounded-xl ft-primary bg-ft-primary px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500 hover:-translate-y-0.5 transition-all duration-200 sm:px-4'

  return (
    <header className='fixed top-0 inset-x-0 z-50'>
      <div className='mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8'>
        <nav className='mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--rule)] bg-[var(--paper)] backdrop-blur-xl px-4 py-3 shadow-sm sm:px-5'>
          <Link to='/' className='flex shrink-0 items-center gap-2.5 group'>
            <FinanceBrand />
          </Link>

          <div className='hidden md:flex items-center gap-8'>
            <a href='#features' className='text-sm text-[var(--ft-secondary)] hover:text-[var(--ink)] transition-colors duration-200'>
              Características
            </a>
            <a href='#how-it-works' className='text-sm text-[var(--ft-secondary)] hover:text-[var(--ink)] transition-colors duration-200'>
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
                <Link to='/sign-in' className='whitespace-nowrap text-sm text-[var(--ink)] hover:text-[var(--ink)] transition-colors duration-200'>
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
      <div className='mx-auto grid max-w-screen-xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:py-20'>
          <div className='max-w-xl'>
            <h1 className='m-0 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl'>
              ¿Cuánto te queda este mes?
            </h1>
            <p className='my-6 max-w-md text-lg leading-relaxed text-[var(--ft-secondary)]'>
              Compará lo que cobraste con lo que gastaste. Revisá qué falta pagar antes de decidir cuánto ahorrar.
            </p>
            <div className='flex flex-col sm:flex-row gap-3'>
              <Link
                to={signedIn ? PANEL_PATH : '/sign-up'}
                className='flex items-center justify-center gap-2 rounded-xl ft-primary bg-ft-primary px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-green-500 hover:-translate-y-0.5 transition-all duration-200'
              >
                {signedIn ? 'Ir al panel' : 'Comenzar gratis'}
                <ArrowRightIcon className='w-4 h-4' />
              </Link>
              <a
                href='#how-it-works'
                className='flex items-center justify-center gap-2 rounded-xl border border-[var(--rule)] bg-[var(--rule)] px-6 py-3.5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--rule)] hover:text-[var(--ink)] transition-all duration-200'
              >
                Ver cómo funciona
              </a>
            </div>
            {!signedIn && (
              <p className='m-0 mt-4 text-sm text-[var(--ft-secondary)]'>
                ¿Ya tenés cuenta?{' '}
                <Link to='/sign-in' className='font-semibold text-[var(--credit)] underline underline-offset-4 hover:text-[var(--credit)]'>
                  Iniciar sesión
                </Link>
              </p>
            )}
          </div>

          <div className='min-w-0 overflow-hidden rounded-ft-2xl border border-[var(--rule)]'>
            <DashboardPreview label='Dashboard, versión escritorio' />
          </div>
      </div>
    </section>
  )
}

const FeaturesSection = () => (
  <section id='features' className='mx-auto grid max-w-screen-xl scroll-mt-24 gap-8 border-t border-[var(--rule)] px-5 py-12 sm:px-8 lg:grid-cols-3'>
    <h2 className='m-0 text-3xl font-semibold tracking-tight'>Tu plata, por partes</h2>
    <div className='grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-2'>
      {FEATURES.map(({ title, description, icon: Icon }) => (
        <div key={title} className='ft-reveal'>
          <h3 className='m-0 flex items-center gap-2 text-base font-semibold'>
            <Icon aria-hidden='true' className='size-5 text-[var(--credit)]' />{title}
          </h3>
          <p className='m-0 mt-1 text-sm text-[var(--ft-secondary)]'>{description}</p>
        </div>
      ))}
    </div>
  </section>
)

const HowItWorksSection = () => (
  <section id='how-it-works' className='scroll-mt-24 bg-[var(--paper)]'>
    <div className='mx-auto grid max-w-5xl items-center gap-8 px-5 py-12 sm:grid-cols-2'>
      <div>
        <h2 className='ft-reveal-block text-3xl font-semibold tracking-tight'>Empieza en 3 simples pasos</h2>
        {STEPS.map(({ number, title, description }) => (
          <div key={number} className='ft-reveal-block flex gap-4 border-t border-[var(--rule)] py-4'>
            <span className='font-medium tabular-nums text-[var(--credit)]'>{number}</span>
            <div>
              <h3 className='m-0 text-base font-semibold'>{title}</h3>
              <p className='m-0 mt-1 text-sm text-[var(--ft-secondary)]'>{description}</p>
            </div>
          </div>
        ))}
      </div>
      <div className='ft-reveal-block mx-auto w-full max-w-xs overflow-hidden rounded-ft-2xl border border-[var(--rule)]'>
        <DashboardPreview compact label='Dashboard, versión móvil' />
      </div>
    </div>
  </section>
)

const CtaSection = () => (
  <section className='ft-reveal-block mx-auto flex max-w-screen-xl flex-wrap items-center justify-between gap-5 px-5 py-12 sm:px-8'>
    <h2 className='m-0 text-2xl font-semibold'>¿Listo para ordenar tus finanzas?</h2>
    <div className='flex flex-wrap items-center gap-5'>
      <Link to='/sign-up' className='ft-primary rounded-ft-lg px-5 py-3 font-semibold no-underline'>Crear cuenta gratuita</Link>
      <Link to='/sign-in' className='text-[var(--credit)]'>Ya tengo cuenta</Link>
    </div>
  </section>
)

const Footer = () => {
  const signedIn = useSignedIn()

  return (
    <footer className='border-t border-[var(--rule)] bg-[var(--canvas)] py-10'>
      <div className='mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col sm:flex-row items-center justify-between gap-6'>
          <Link to='/' className='flex items-center gap-2'>
            <FinanceBrand />
          </Link>

          <nav className='flex items-center gap-6'>
            {signedIn
              ? (
                <Link to={PANEL_PATH} className='text-sm text-[var(--ft-secondary)] hover:text-[var(--ink)] transition-colors'>
                  Ir al panel
                </Link>
                )
              : (
                <>
                  <Link to='/sign-in' className='text-sm text-[var(--ft-secondary)] hover:text-[var(--ink)] transition-colors'>
                    Iniciar sesión
                  </Link>
                  <Link to='/sign-up' className='text-sm text-[var(--ft-secondary)] hover:text-[var(--ink)] transition-colors'>
                    Crear cuenta
                  </Link>
                </>
                )}
          </nav>

          <p className='text-sm text-[var(--ft-secondary)]'>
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
    <div className='public-home min-h-screen bg-[var(--canvas)] font-ft text-[var(--ink)]'>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      {!signedIn && <CtaSection />}
      <Footer />
    </div>
  )
}
