import { useContext, useState, type ChangeEvent, type ComponentType, type FormEvent, type SVGProps } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthContext } from '../context/useAuth'
import { validateEmail, validatePassword, validateRequired } from '../helpers/validations'
import { signIn, signUp } from '../services/auth'
import { buildPostLoginRedirect } from '../utils/authRedirect'
import { clearSessionStorage } from '../storage/clearSessionStorage'
import { isBiometricEnabled, isOfferDismissed } from '../storage/biometricDevice'
import { useBiometricSupport } from '../hooks/useBiometricSupport'
import { BiometricOffer } from '../components/auth/BiometricOffer'
import { BiometricSignInButton } from '../components/auth/BiometricSignInButton'
import { Popups } from '../components/Popups'
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline'

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

interface SignProps {
  title: string
  to: string
}

interface FieldProps {
  id: string
  label: string
  type?: string
  placeholder?: string
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  error?: string
  icon?: IconComponent
}

const DarkInput = ({ id, label, type = 'text', placeholder, value, onChange, error, icon: Icon }: FieldProps) => (
  <div className='mb-5'>
    <label htmlFor={id} className='mb-1.5 block text-sm font-medium text-slate-300'>
      {label}
    </label>
    <div className='relative'>
      {Icon && (
        <div className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2'>
          <Icon className='h-4 w-4 text-slate-500' />
        </div>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl border bg-slate-800/60 px-4 py-2.5 text-sm text-slate-50 outline-none transition-all duration-200 placeholder:text-slate-600 focus:border-green-500/60 focus:bg-slate-800 focus:ring-1 focus:ring-green-500/20 ${Icon ? 'pl-9' : ''} ${error ? 'border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20' : 'border-white/10 hover:border-white/20'}`}
      />
    </div>
    {error && <p className='m-0 mt-1.5 text-xs text-red-400'>{error}</p>}
  </div>
)

const DarkPassword = ({ value, onChange, error }: { value: string, onChange: (event: ChangeEvent<HTMLInputElement>) => void, error?: string }) => {
  const [show, setShow] = useState(false)
  return (
    <div className='mb-5'>
      <label htmlFor='password' className='mb-1.5 block text-sm font-medium text-slate-300'>
        Contraseña
      </label>
      <div className='relative'>
        <div className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2'>
          <LockClosedIcon className='h-4 w-4 text-slate-500' />
        </div>
        <input
          id='password'
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder='••••••••'
          className={`w-full rounded-xl border bg-slate-800/60 py-2.5 pl-9 pr-10 text-sm text-slate-50 outline-none transition-all duration-200 placeholder:text-slate-600 focus:border-green-500/60 focus:bg-slate-800 focus:ring-1 focus:ring-green-500/20 ${error ? 'border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20' : 'border-white/10 hover:border-white/20'}`}
        />
        <button
          type='button'
          onClick={() => setShow((current) => !current)}
          className='absolute right-3 top-1/2 w-auto -translate-y-1/2 border-none bg-transparent text-slate-500 transition-colors hover:text-slate-300'
          aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {show
            ? <EyeSlashIcon className='h-4 w-4' />
            : <EyeIcon className='h-4 w-4' />}
        </button>
      </div>
      {error && <p className='m-0 mt-1.5 text-xs text-red-400'>{error}</p>}
    </div>
  )
}

export function Sign ({ title, to }: SignProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { login, token } = useContext(AuthContext)
  const { supported, loading: biometricLoading } = useBiometricSupport()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [offerToken, setOfferToken] = useState<string | null>(null)

  const isLogin = title === 'Log in'

  if (!token) {
    clearSessionStorage()
  }

  const handleChangeEmail = (event: ChangeEvent<HTMLInputElement>) => {
    const newEmail = event.target.value
    setEmail(newEmail)
    setErrors({ ...errors, email: (validateRequired(newEmail, 'Email o username') || validateEmail(newEmail)) })
  }

  const handleChangePassword = (event: ChangeEvent<HTMLInputElement>) => {
    const newPass = event.target.value
    setPassword(newPass)
    setErrors({ ...errors, password: (validateRequired(newPass, 'Contraseña') || validatePassword(newPass)) })
  }

  const isFormValid = () =>
    !validateRequired(email) &&
    !validateRequired(password) &&
    !validateEmail(email) &&
    !validatePassword(password) &&
    Object.values(errors).every((entry) => entry === '')

  const finishLogin = (authToken: string) => {
    buildPostLoginRedirect(searchParams.get('next'), authToken, navigate)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!isFormValid()) {
      setErrors({
        email: (validateRequired(email, 'Email'), validateEmail(email)),
        password: (validateRequired(password, 'Contraseña'), validatePassword(password))
      })
      return
    }

    setLoading(true)
    const user = { email, password }

    if (isLogin) {
      signIn(user)
        .then((res) => {
          if (res && res.token) {
            const { idUser, username, rol, permissions } = res.decodedToken
            login({ idUser, username, rol, permissions, token: res.token })
            if (supported && !biometricLoading && !isBiometricEnabled() && !isOfferDismissed()) {
              setOfferToken(res.token)
              return
            }
            finishLogin(res.token)
          } else {
            setShow({ error: true, success: false })
            setMessage(`Error al ingresar, ${res.error}`)
          }
        })
        .catch((error) => {
          setShow({ error: true, success: false })
          setMessage(`Error al ingresar, ${error}`)
        })
        .finally(() => setLoading(false))
    } else {
      signUp(user)
        .then((res) => {
          if (res && res.message) {
            setEmail('')
            setPassword('')
            setShow({ error: false, success: true })
            setMessage('Usuario creado, iniciando sesión en 2s...')
            setTimeout(() => navigate('/sign-in'), 2000)
          } else {
            setShow({ error: true, success: false })
            setMessage(`Error al crear usuario, ${res.error}`)
          }
        })
        .catch((error) => {
          setShow({ error: true, success: false })
          setMessage(`Error al crear el usuario, ${error.message}`)
        })
        .finally(() => setLoading(false))
    }
  }

  return (
    <>
      <div className='max-w-full rounded-2xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-black/40 backdrop-blur-sm'>
        {offerToken
          ? <BiometricOffer onContinue={() => finishLogin(offerToken)} />
          : (
            <>
              <div className='mb-7'>
                <h1 className='m-0 text-2xl font-extrabold tracking-tight text-slate-50'>
                  {isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
                </h1>
                <p className='m-0 mt-1 text-sm text-slate-400'>
                  {isLogin
                    ? 'Bienvenido de vuelta. Ingresa tus credenciales.'
                    : 'Completa tus datos para comenzar.'}
                </p>
              </div>

              {isLogin && <BiometricSignInButton />}

              <form onSubmit={handleSubmit} noValidate>
                <DarkInput
                  id='email'
                  label='Email o username'
                  placeholder='ejemplo@correo.com'
                  value={email}
                  onChange={handleChangeEmail}
                  error={errors.email}
                  icon={EnvelopeIcon}
                />
                <DarkPassword
                  value={password}
                  onChange={handleChangePassword}
                  error={errors.password}
                />

                <button
                  type='submit'
                  disabled={!isFormValid() || loading}
                  className='mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-green-900/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-green-600'
                >
                  {loading
                    ? <span className='h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white' />
                    : (
                      <>
                        {isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
                        <ArrowRightIcon className='h-4 w-4' />
                      </>
                      )}
                </button>
              </form>

              <div className='mt-5 flex flex-col items-center gap-2'>
                <Link
                  to={to}
                  className='text-sm text-slate-400 transition-colors duration-200 hover:text-green-400'
                >
                  {isLogin ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Iniciá sesión'}
                </Link>
                {isLogin && (
                  <Link
                    to='/forgot-password'
                    className='text-xs text-slate-500 transition-colors duration-200 hover:text-slate-300'
                  >
                    Olvidé mi contraseña
                  </Link>
                )}
              </div>
            </>
            )}
      </div>

      {show && (
        <Popups
          showMessage={show.success || show.error}
          message={message}
          className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'}
          onClick={() => setShow({ error: false, success: false })}
        />
      )}
    </>
  )
}
