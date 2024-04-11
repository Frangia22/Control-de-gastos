import { useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { InputText } from '../components/Input'
// import { Popups } from '../components/Popups'
import { validateEmail, validateRequired } from '../helpers/validations'

export function ForgotPassword ({ title }) {
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
  // const [show, setShow] = useState({ error: false, success: false })
  // const [message, setMessage] = useState('')
  const handleChangeEmail = (event) => {
    const newEmail = event.target.value
    setEmail(newEmail)
    setErrors({ ...errors, email: (validateRequired(newEmail, 'Email o username') || validateEmail(newEmail)) })
  }
  const isFormValid = () => {
    return !validateRequired(email) && !validateEmail(email) && Object.values(errors).every(error => error === '')
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    if (isFormValid()) {
      const user = {
        email
      }
      console.log(user)
    } else {
      const newErrors = {
        email: (validateRequired(email, 'Email'), validateEmail(email))
      }
      setErrors(newErrors)
    }
  }
  return (
    <>
      <div className='basis-full md:basis-1/2 flex flex-col justify-center items-center mx-4 my-4'>
        <h1 className='mb-4 text-xl'>{title}</h1>
        <form className='w-full px-4' onSubmit={handleSubmit}>
          <InputText label='Email' error={errors.email} placeholder='example@example.com' inputId='email' value={email} onChange={handleChangeEmail} />
          <Button disabled={!isFormValid()} type='submit' title={title} buttonStyle='bg-green-500/90 border-green-600/95 text-slate-900 dark:bg-green-500/90 dark:border-green-400/90 font-semibold rounded-lg' />
        </form>
      </div>
      {/* {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />} */}
    </>
  )
}
