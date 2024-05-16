import { useContext, useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { InputText, Password } from '../components/Input'
import { validateEmail, validatePassword, validateRequired } from '../helpers/validations'
import { Link, useNavigate } from 'react-router-dom'
import { signIn, signUp } from '../services/auth'
import { Popups } from '../components/Popups'
import { AuthContext } from '../context/useAuth'

export function Sign ({ title, to }) {
  const navigate = useNavigate()
  const { login, token, verifyExpirationToken } = useContext(AuthContext)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  if (!token || !verifyExpirationToken(token)) {
    window.localStorage.clear()
  }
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
  const isFormValid = () => {
    return !validateRequired(email) && !validateRequired(password) && !validateEmail(email) && !validatePassword(password) && Object.values(errors).every(error => error === '')
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    if (isFormValid()) {
      const user = {
        email,
        password
      }
      if (title === 'Log in') {
        signIn(user)
          .then((res) => {
            if (res && res.token) {
              const { idUser, username, rol, permissions } = res.decodedToken
              const token = res.token
              const userAuth = { idUser, username, rol, permissions, token }
              login(userAuth)
              navigate('/dashboard')
            } else {
              setShow({ ...show, error: true })
              setMessage(`Error al ingresar, ${res.error}`)
            }
          })
          .catch((error) => {
            setShow({ ...show, error: true })
            setMessage(`Error al ingresar, ${error}`)
          })
      } else {
        signUp(user)
          .then((res) => {
            if (res && res.message) {
              setEmail('')
              setPassword('')
              setShow({ ...show, success: true })
              setMessage('Usuario creado!!, Inicie sesión en 2s')
              setTimeout(() => {
                navigate('/sign-in')
              }, 2000)
            } else {
              setShow({ ...show, error: true })
              setMessage(`Error al crear usuario, ${res.error}`)
            }
          })
          .catch((error) => {
            setShow({ ...show, error: true })
            setMessage(`Error al crear el usuario, ${error.message}`)
          })
      }
    } else {
      const newErrors = {
        email: (validateRequired(email, 'Email'), validateEmail(email)),
        password: (validateRequired(password, 'Contraseña'), validatePassword(password))
      }
      setErrors(newErrors)
    }
  }
  return (
    <>
      <div className='basis-full md:basis-1/2 flex flex-col justify-center items-center mx-4 my-4'>
        <h1 className='mb-4 text-xl'>{title}</h1>
        <form className='w-full px-4' onSubmit={handleSubmit}>
          <InputText label='Email o username' error={errors.email} placeholder='example@example.com' inputId='email' value={email} onChange={handleChangeEmail} />
          <Password error={errors.password} value={password} onChange={handleChangePassword} />
          <Button disabled={!isFormValid()} type='submit' title={title} buttonStyle='bg-green-500/90 border-green-600/95 text-slate-900 dark:bg-green-500/90 dark:border-green-400/90 font-semibold rounded-lg' />
        </form>
        {title === 'Log in' ? <Link className='text-xs font-medium text-slate-950 dark:text-slate-50' to={to}>No tengo cuenta?</Link> : <Link className='text-xs' to={to}>Ya tengo cuenta?</Link>}
        {title === 'Log in' && <Link className='text-xs font-medium text-slate-950 dark:text-slate-50' to='/forgot-password'>Olvide mi contraseña?</Link>}
      </div>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
    </>
  )
}
