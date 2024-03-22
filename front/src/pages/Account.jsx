import { useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { InputText } from '../components/Input'
import { validateRequired } from '../helpers/validations'

export function Account () {
  const [firstname, setFirstname] = useState('')
  const [lastname, setLastname] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  // const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({ firstname: '', lastname: '', email: '', username: '' })
  const handleChangeFirstname = (event) => {
    const newFirstname = event.target.value
    setFirstname(newFirstname)
    setErrors({ ...errors, firstname: validateRequired(newFirstname, 'Nombre') })
  }
  const handleChangeLastname = (event) => {
    const newLastname = event.target.value
    setLastname(newLastname)
    setErrors({ ...errors, lastname: validateRequired(newLastname, 'Apellido') })
  }
  const handleChangeUsername = (event) => {
    const newUsername = event.target.value
    setUsername(newUsername)
    setErrors({ ...errors, username: validateRequired(newUsername, 'Usuario') })
  }
  const handleChangeEmail = (event) => {
    const newEmail = event.target.value
    setEmail(newEmail)
    setErrors({ ...errors, email: validateRequired(newEmail, 'Email') })
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    console.log(firstname, lastname)
  }
  return (
    <section className='grid place-content-center justify-items-center mx-4 md:mx-auto mb-0 w-full'>
      <div className='w-full md:w-1/3 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4'>
        <h1 className='text-center text-xl mb-0 mt-8 md:mt-2 py-2'>Mi cuenta</h1>
        <form className='px-2' onSubmit={handleSubmit}>
          <InputText placeholder='Lupin' error={errors.firstname} label='Nombre' onChange={handleChangeFirstname} value={firstname} inputId='firstname' />
          <InputText placeholder='Lupinaso' error={errors.lastname} label='Apellido' value={lastname} onChange={handleChangeLastname} inputId='lastname' />
          <InputText placeholder='lupinaso22' error={errors.username} label='Nombre de usuario' onChange={handleChangeUsername} value={username} inputId='username' />
          <InputText placeholder='example@example.com' error={errors.email} label='Email' onChange={handleChangeEmail} value={email} inputId='email' />
          <Button type='submit' title='Guardar cambios' buttonStyle='bg-green-500/90 border-green-600/95 dark:bg-green-600 dark:border-green-700/95 rounded-lg text-slate-900 hover:text-stone-950 hover:font-bold py-1' />
        </form>
      </div>
    </section>
  )
}
