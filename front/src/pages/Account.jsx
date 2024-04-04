import { useEffect, useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { InputText } from '../components/Input'
import { validateRequired } from '../helpers/validations'
import { useUser } from '../hooks/useUser'
import { updateDataUser } from '../services/users'
import { Popups } from '../components/Popups'
import { SkeletonAccount } from '../components/SkeletonAccount'

export default function Account () {
  const { dataUser, userData, loading } = useUser()
  const [firstname, setFirstname] = useState('')
  const [lastname, setLastname] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [show, setShow] = useState({ error: false, success: false })
  const [errors, setErrors] = useState({ firstname: '', lastname: '', email: '', username: '' })
  useEffect(() => {
    if (Object.keys(userData).length > 0) {
      setFirstname(userData.firstname || '')
      setLastname(userData.lastname || '')
      setUsername(userData.username || '')
      setEmail(userData.email || '')
    } else {
      dataUser()
    }
  }, [userData])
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
  const isFormValid = () => {
    return !validateRequired(firstname) && !validateRequired(lastname) && !validateRequired(email) && !validateRequired(username) && Object.values(errors).every(error => error === '')
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    if (isFormValid()) {
      const data = {
        firstname,
        lastname,
        username,
        email
      }
      updateDataUser(data)
        .then((res) => {
          if (res) {
            dataUser()
            setShow({ ...show, success: true })
            setMessage('Usuario actualizado!!')
          }
        })
        .catch((error) => {
          setShow({ ...show, error: true })
          setMessage(`Error al actualizar el usuario ${error.message}`)
        })
    } else {
      const newErrors = {
        firstname: validateRequired(firstname, 'Nombre'),
        lastname: validateRequired(lastname, 'Apellido'),
        username: validateRequired(username, 'Nombre de usuario'),
        email: validateRequired(email, 'Email')
      }
      setErrors(newErrors)
    }
  }
  return (
    <>
      <section className='grid place-content-center justify-items-center mx-4 md:mx-auto mb-0 w-full'>
        {loading
          ? <div><SkeletonAccount /></div>
          : (
            <div className='w-full md:w-1/3 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4'>
              <h1 className='text-center text-xl mb-0 mt-8 md:mt-2 py-2'>Mi cuenta</h1>
              <form className='px-2' onSubmit={handleSubmit}>
                <InputText placeholder='Lupin' error={errors.firstname} label='Nombre' onChange={handleChangeFirstname} value={firstname} inputId='firstname' />
                <InputText placeholder='Lupinaso' error={errors.lastname} label='Apellido' value={lastname} onChange={handleChangeLastname} inputId='lastname' />
                <InputText placeholder='lupinaso22' error={errors.username} label='Nombre de usuario' value={username} onChange={handleChangeUsername} inputId='username' />
                <InputText placeholder='example@example.com' error={errors.email} label='Email' onChange={handleChangeEmail} value={email} inputId='email' />
                <Button disabled={!isFormValid()} type='submit' title='Guardar cambios' buttonStyle='bg-green-500/90 border-green-600/95 dark:bg-green-600 dark:border-green-700/95 rounded-lg text-slate-900 hover:text-stone-950 hover:font-bold py-1' />
              </form>
            </div>
            )}
      </section>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
      <div className='h-20 lg:hidden' />
    </>
  )
}
