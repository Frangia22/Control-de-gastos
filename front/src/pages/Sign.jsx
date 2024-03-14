import { useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { InputText } from '../components/Input'
import { validateEmail, validatePassword, validateRequired } from '../helpers/validations'
import { Link, useNavigate } from 'react-router-dom'
import { signIn, signUp } from '../services/incomes'
import { Popups } from '../components/Popups'

export function Sign ({ title, to }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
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
            if (res) {
              const { idUser, username, rol } = res.decodedToken
              window.localStorage.setItem('token', res.token)
              window.localStorage.setItem('idUser', idUser)
              window.localStorage.setItem('username', username)
              window.localStorage.setItem('rol', rol)
              navigate('/')
            }
          })
          .catch((error) => {
            setShow({ ...show, error: true })
            setMessage(`Error al ingresar, ${error.message}`)
          })
      } else {
        signUp(user)
          .then((res) => {
            if (res) {
              setShow({ ...show, success: true })
              setEmail('')
              setPassword('')
              setMessage('Usuario creado!!')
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
    <section className='grid w-3/5 place-items-center mb-0 mx-auto'>
      <div className='flex w-2/4 dark:bg-slate-800 rounded-xl shadow-md dark:shadow-slate-700'>
        <div className='basis-1/2'>
          <img className='h-full object-cover rounded-l-xl' src='../../public/img/sign.avif' alt='Imagen ilustrativa' />
        </div>
        <div className='basis-1/2 flex flex-col justify-center items-center mx-4 my-4'>
          <h1 className='mb-4 text-xl'>{title}</h1>
          <form className='w-full px-4' onSubmit={handleSubmit}>
            <InputText label='Email o username' error={errors.email} inputId='email' value={email} onChange={handleChangeEmail} />
            <InputText label='Contraseña' error={errors.password} inputId='password' value={password} onChange={handleChangePassword} />
            <Button disabled={!isFormValid()} type='submit' title={title} buttonStyle='dark:bg-green-500/90 dark:border-green-400/90 font-semibold rounded-lg' />
          </form>
          {title === 'Log in' ? <Link className='text-xs' to={to}>No tengo cuenta?</Link> : <Link className='text-xs' to={to}>Ya tengo cuenta?</Link>}
        </div>
      </div>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
    </section>
  )
}
