import { useContext, useState, type ChangeEvent, type FormEvent } from 'react'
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
import { InputText, Password } from '../components/Input'
import { Button } from '../components/ui/Button'

interface SignProps {
  title: string
  to: string
}

const linkClass = 'inline-flex min-h-touch items-center rounded-ft-lg px-2 text-sm font-medium text-ft-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:text-ft-primary-dark'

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
        email: validateRequired(email, 'Email') || validateEmail(email),
        password: validateRequired(password, 'Contraseña') || validatePassword(password)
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

  const title_ = isLogin ? 'Iniciar sesión' : 'Crear cuenta'

  return (
    <>
      {offerToken
        ? <BiometricOffer onContinue={() => finishLogin(offerToken)} />
        : (
          <>
            <div className='mb-6'>
              <h1 className='m-0 text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark'>{title_}</h1>
              <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
                {isLogin
                  ? 'Bienvenido de vuelta. Ingresá tus credenciales.'
                  : 'Completá tus datos para comenzar.'}
              </p>
            </div>

            {isLogin && <BiometricSignInButton />}

            <form onSubmit={handleSubmit} noValidate className='space-y-4'>
              <InputText
                label='Email o username'
                inputId='email'
                placeholder='ejemplo@correo.com'
                autoComplete='username'
                inputMode='email'
                value={email}
                onChange={handleChangeEmail}
                error={errors.email}
              />
              <Password
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={handleChangePassword}
                error={errors.password}
              />
              <Button type='submit' disabled={!isFormValid() || loading} className='mt-2 w-full'>
                {loading ? (isLogin ? 'Ingresando…' : 'Creando cuenta…') : title_}
              </Button>
            </form>

            <div className='mt-4 flex flex-col items-center'>
              <Link to={to} className={linkClass}>
                {isLogin ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Iniciá sesión'}
              </Link>
              {isLogin && (
                <Link to='/forgot-password' className={linkClass}>
                  Olvidé mi contraseña
                </Link>
              )}
            </div>
          </>
          )}

      {show.success || show.error
        ? (
          <Popups
            showMessage
            message={message}
            tone={show.error ? 'error' : 'success'}
            onClick={() => setShow({ error: false, success: false })}
          />
          )
        : null}
    </>
  )
}
