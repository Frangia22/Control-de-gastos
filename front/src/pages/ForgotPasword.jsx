import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Popups } from '../components/Popups'
import { validateEmail, validatePassword, validateRequired } from '../helpers/validations'
import { useAuth } from '../hooks/useAuth'
import {
  EnvelopeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline'

// ─── Sub-components ───────────────────────────────────────────────────────────

const DarkInput = ({ id, label, type = 'text', placeholder, value, onChange, error, icon: Icon }) => (
  <div className='mb-5'>
    <label htmlFor={id} className='block text-sm font-medium text-slate-300 mb-1.5'>
      {label}
    </label>
    <div className='relative'>
      {Icon && (
        <div className='absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none'>
          <Icon className='w-4 h-4 text-slate-500' />
        </div>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl border bg-slate-800/60 px-4 py-2.5 text-sm text-slate-50 placeholder:text-slate-600 outline-none transition-all duration-200
          focus:ring-1 focus:border-green-500/60 focus:ring-green-500/20 focus:bg-slate-800
          ${Icon ? 'pl-9' : ''}
          ${error ? 'border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20' : 'border-white/10 hover:border-white/20'}`}
      />
    </div>
    {error && <p className='mt-1.5 text-xs text-red-400'>{error}</p>}
  </div>
)

const DarkPassword = ({ value, onChange, error }) => {
  const [show, setShow] = useState(false)
  return (
    <div className='mb-5'>
      <label htmlFor='password' className='block text-sm font-medium text-slate-300 mb-1.5'>
        Nueva contraseña
      </label>
      <div className='relative'>
        <div className='absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none'>
          <LockClosedIcon className='w-4 h-4 text-slate-500' />
        </div>
        <input
          id='password'
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder='••••••••'
          className={`w-full rounded-xl border bg-slate-800/60 pl-9 pr-10 py-2.5 text-sm text-slate-50 placeholder:text-slate-600 outline-none transition-all duration-200
            focus:ring-1 focus:border-green-500/60 focus:ring-green-500/20 focus:bg-slate-800
            ${error ? 'border-red-500/50 focus:border-red-500/60 focus:ring-red-500/20' : 'border-white/10 hover:border-white/20'}`}
        />
        <button
          type='button'
          onClick={() => setShow(s => !s)}
          className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors w-auto bg-transparent border-none'
          aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {show ? <EyeSlashIcon className='w-4 h-4' /> : <EyeIcon className='w-4 h-4' />}
        </button>
      </div>
      {error && <p className='mt-1.5 text-xs text-red-400'>{error}</p>}
    </div>
  )
}

// ─── ForgotPassword ───────────────────────────────────────────────────────────

export function ForgotPassword ({ title }) {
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

  const handleChangeEmail = (event) => {
    const newEmail = event.target.value
    setEmail(newEmail)
    setErrors({ ...errors, email: (validateRequired(newEmail, 'Email') || validateEmail(newEmail)) })
  }

  const handleChangePassword = (event) => {
    const newPass = event.target.value
    setPassword(newPass)
    setErrors({ ...errors, password: (validateRequired(newPass, 'Contraseña') || validatePassword(newPass)) })
  }

  const isEmailValid = () =>
    !validateRequired(email) && !validateEmail(email) && Object.values(errors).every(e => e === '')

  const isPassValid = () =>
    !validateRequired(password) && !validatePassword(password) && Object.values(errors).every(e => e === '')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!isEmailValid() && !isPassValid()) {
      setErrors({
        email: (validateRequired(email, 'Email'), validateEmail(email)),
        password: (validateRequired(password, 'Password'), validatePassword(password)),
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
          setShow({ error: true, success: false })
          setPassword('')
          setMessage(`Error: ${res.error}`)
        }
      } else {
        const res = await sendEmailResetPassword(email)
        if (!res.error) {
          setShow({ error: false, success: true })
          setMessage('Correo de restablecimiento enviado')
          setEmail('')
        } else {
          setShow({ error: true, success: false })
          setMessage(res.error || 'Error al enviar correo')
          setEmail('')
        }
      }
    } catch (err) {
      setShow({ error: true, success: false })
      setMessage(isNewPassword ? 'Error al cambiar contraseña' : 'Error al enviar correo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Card */}
      <div className='rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-sm p-8 shadow-2xl shadow-black/40'>
        {/* Header */}
        <div className='mb-7'>
          <h1 className='text-2xl font-extrabold text-slate-50 tracking-tight'>
            {isNewPassword ? 'Nueva contraseña' : 'Restablecer contraseña'}
          </h1>
          <p className='mt-1 text-sm text-slate-400'>
            {isNewPassword
              ? 'Ingresá tu nueva contraseña para recuperar el acceso.'
              : 'Te enviamos un enlace de recuperación a tu email.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          {isNewPassword
            ? (
              <DarkPassword
                value={password}
                onChange={handleChangePassword}
                error={errors.password}
              />
              )
            : (
              <DarkInput
                id='email'
                label='Email'
                placeholder='ejemplo@correo.com'
                value={email}
                onChange={handleChangeEmail}
                error={errors.email}
                icon={EnvelopeIcon}
              />
              )}

          <button
            type='submit'
            disabled={(isNewPassword ? !isPassValid() : !isEmailValid()) || loading}
            className='mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-green-900/30
              hover:bg-green-500 hover:-translate-y-0.5 transition-all duration-200
              disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:bg-green-600'
          >
            {loading
              ? <span className='w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin' />
              : (
                <>
                  {isNewPassword ? 'Guardar contraseña' : 'Enviar enlace'}
                  <ArrowRightIcon className='w-4 h-4' />
                </>
                )}
          </button>
        </form>

        {/* Back link */}
        <div className='mt-5 flex justify-center'>
          <Link
            to='/sign-in'
            className='flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-300 transition-colors duration-200'
          >
            <ArrowLeftIcon className='w-3.5 h-3.5' />
            Volver al inicio de sesión
          </Link>
        </div>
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
