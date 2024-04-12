import { useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { InputText, Password } from '../components/Input'
import { Popups } from '../components/Popups'
import { validateEmail, validatePassword, validateRequired } from '../helpers/validations'
import { useAuth } from '../hooks/useAuth'
import { Link, useNavigate, useParams } from 'react-router-dom'

export function ForgotPassword ({ title }) {
  const navigate = useNavigate()
  const { sendEmailResetPassword, resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
  const { token } = useParams()
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const handleChangeEmail = (event) => {
    const newEmail = event.target.value
    setEmail(newEmail)
    setErrors({ ...errors, email: (validateRequired(newEmail, 'Email o username') || validateEmail(newEmail)) })
  }
  const handleChangePassword = (event) => {
    const newPass = event.target.value
    setPassword(newPass)
    setErrors({ ...errors, password: (validateRequired(newPass, 'Contraseña') || validatePassword(newPass)) })
  }
  const isEmailValid = () => {
    return !validateRequired(email) && !validateEmail(email) && Object.values(errors).every(error => error === '')
  }
  const isPassValid = () => {
    return !validateRequired(password) && !validatePassword(password) && Object.values(errors).every(error => error === '')
  }
  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isEmailValid() || isPassValid()) {
      if (title === 'Nueva contraseña') {
        try {
          const res = await resetPassword(token, password)
          if (!res.error) {
            setShow({ ...show, success: true })
            setTimeout(() => {
              navigate('/sign-in')
            }, 2000)
            setPassword('')
            setMessage('Contraseña cambiada!!')
          } else {
            setShow({ ...show, error: true })
            setPassword('')
            setMessage(`Error, ${res.error}`)
          }
        } catch (err) {
          setShow({ ...show, error: true })
          setMessage('Error al cambiar contraseña')
        }
      } else {
        try {
          const res = await sendEmailResetPassword(email)
          if (!res.error) {
            setShow({ ...show, success: true })
            setMessage('Correo de reestablecimiento enviado!!')
            setEmail('')
          } else {
            setShow({ ...show, error: true })
            setMessage(res.error || 'Error al enviar correo')
            setEmail('')
          }
        } catch (err) {
          setShow({ ...show, error: true })
          setMessage(err || 'Error al enviar correo')
        }
      }
    } else {
      const newErrors = {
        email: (validateRequired(email, 'Email'), validateEmail(email)),
        password: (validateRequired(password, 'Password'), validatePassword(password))
      }
      setErrors(newErrors)
    }
  }
  return (
    <>
      <div className='basis-full md:basis-1/2 flex flex-col justify-center items-center mx-4 my-4'>
        <h1 className='mb-4 text-xl'>{title}</h1>
        <form className='w-full px-4' onSubmit={handleSubmit}>
          {title === 'Nueva contraseña'
            ? <Password error={errors.password} value={password} onChange={handleChangePassword} />
            : <InputText label='Email' error={errors.email} placeholder='example@example.com' inputId='email' value={email} onChange={handleChangeEmail} />}
          <Button disabled={title === 'Nueva contraseña' ? !isPassValid : !isEmailValid} type='submit' title={title} buttonStyle='bg-green-500/90 border-green-600/95 text-slate-900 dark:bg-green-500/90 dark:border-green-400/90 font-semibold rounded-lg' />
        </form>
        {title === 'Reestablecer contraseña' && <Link className='text-xs font-medium text-slate-950 dark:text-slate-50' to='/sign-in'>Volver</Link>}
      </div>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
    </>
  )
}
