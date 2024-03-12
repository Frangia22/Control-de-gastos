import { useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { InputText } from '../components/Input'
import { validateEmail, validatePassword, validateRequired } from '../helpers/validations'
import { Link } from 'react-router-dom'

export function Sign ({ title, to }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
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
        console.log('Usuario logueado: ', user)
      } else {
        console.log('Usuario registrado: ', user)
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
      <div className='flex w-2/4 h-1/2 dark:bg-slate-800 rounded-xl shadow-md dark:shadow-slate-700'>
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
    </section>
  )
}
