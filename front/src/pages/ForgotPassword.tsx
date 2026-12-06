import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Popups } from '../components/Popups'
import { InputText, Password } from '../components/Input'
import { Button } from '../components/ui/Button'
import { validateEmail, validatePassword, validateRequired } from '../helpers/validations'
import { useAuth } from '../hooks/useAuth'

interface ForgotPasswordProps {
  title: string
}

const backLinkClass = 'inline-flex min-h-touch items-center gap-1.5 rounded-ft-lg px-2 text-sm font-medium text-ft-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary dark:text-ft-primary-dark'

export function ForgotPassword ({ title }: ForgotPasswordProps) {
  const navigate = useNavigate()
  const { sendEmailResetPassword, resetPassword } = useAuth()
  const { token } = useParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const isNewPassword = title === 'Nueva contraseña'

  const handleChangeEmail = (event: ChangeEvent<HTMLInputElement>) => {
    const newEmail = event.target.value
    setEmail(newEmail)
    setErrors({ ...errors, email: validateRequired(newEmail, 'Email') || validateEmail(newEmail) })
  }

  const handleChangePassword = (event: ChangeEvent<HTMLInputElement>) => {
    const newPass = event.target.value
    setPassword(newPass)
    setErrors({ ...errors, password: validateRequired(newPass, 'Contraseña') || validatePassword(newPass) })
  }

  const isEmailValid = () => !validateRequired(email) && !validateEmail(email) && errors.email === ''
  const isPassValid = () => !validateRequired(password) && !validatePassword(password) && errors.password === ''
  const canSubmit = isNewPassword ? isPassValid() : isEmailValid()

  const fail = (text: string) => {
    setShow({ error: true, success: false })
    setMessage(text)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) {
      setErrors({
        email: validateRequired(email, 'Email') || validateEmail(email),
        password: validateRequired(password, 'Contraseña') || validatePassword(password)
      })
      return
    }

    setLoading(true)
    try {
      if (isNewPassword) {
        const res = await resetPassword(token, password)
        if (!res.error) {
          setShow({ error: false, success: true })
          setMessage('Contraseña cambiada correctamente')
          setPassword('')
          setTimeout(() => navigate('/sign-in'), 2000)
        } else {
          setPassword('')
          fail(`Error: ${res.error}`)
        }
      } else {
        const res = await sendEmailResetPassword(email)
        if (!res.error) {
          setShow({ error: false, success: true })
          setMessage('Correo de restablecimiento enviado')
          setEmail('')
        } else {
          setEmail('')
          fail(res.error || 'Error al enviar correo')
        }
      }
    } catch {
      fail(isNewPassword ? 'Error al cambiar contraseña' : 'Error al enviar correo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className='mb-6'>
        <h1 className='m-0 text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark'>
          {isNewPassword ? 'Nueva contraseña' : 'Restablecer contraseña'}
        </h1>
        <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          {isNewPassword
            ? 'Ingresá tu nueva contraseña para recuperar el acceso.'
            : 'Te enviamos un enlace de recuperación a tu email.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className='space-y-4'>
        {isNewPassword
          ? (
            <Password
              label='Nueva contraseña'
              autoComplete='new-password'
              value={password}
              onChange={handleChangePassword}
              error={errors.password}
            />
            )
          : (
            <InputText
              label='Email'
              inputId='email'
              placeholder='ejemplo@correo.com'
              autoComplete='email'
              inputMode='email'
              value={email}
              onChange={handleChangeEmail}
              error={errors.email}
            />
            )}

        <Button type='submit' disabled={!canSubmit || loading} className='mt-2 w-full'>
          {loading ? 'Enviando…' : isNewPassword ? 'Guardar contraseña' : 'Enviar enlace'}
        </Button>
      </form>

      <div className='mt-4 flex justify-center'>
        <Link to='/sign-in' className={backLinkClass}>
          <span aria-hidden='true'>←</span>
          Volver al inicio de sesión
        </Link>
      </div>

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
