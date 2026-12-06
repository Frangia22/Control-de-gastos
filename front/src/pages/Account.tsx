import { useEffect, useState, type FormEvent } from 'react'
import { BiometricSettings } from '../components/account/BiometricSettings'
import { ThemePreferenceField } from '../components/account/ThemePreferenceField'
import { NotificationSettings } from '../components/NotificationSettings'
import { InputText } from '../components/Input'
import { Popups } from '../components/Popups'
import { SkeletonAccount } from '../components/skeletons/SkeletonAccount'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ErrorState } from '../components/ui/ErrorState'
import { formatMoney } from '../helpers/movementFormat'
import { validateRequired } from '../helpers/validations'
import { useAccountProfile } from '../hooks/useAccountProfile'
import { useDashboardPreferences } from '../hooks/useDashboardPreferences'
import { updateDataUser } from '../services/users'

interface FormErrors {
  firstname: string
  lastname: string
  email: string
  username: string
}

const emptyErrors = (): FormErrors => ({
  firstname: '',
  lastname: '',
  email: '',
  username: ''
})

export default function Account () {
  const { userData, loading, error: profileError, reload } = useAccountProfile()
  const {
    showSavingsTotal,
    savingsTotalArs,
    conversionWarning,
    loading: prefsLoading,
    toggleSavingsTotal
  } = useDashboardPreferences()

  const [firstname, setFirstname] = useState('')
  const [lastname, setLastname] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [show, setShow] = useState({ error: false, success: false })
  const [errors, setErrors] = useState<FormErrors>(emptyErrors())
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!userData) return
    setFirstname(userData.firstname || '')
    setLastname(userData.lastname || '')
    setUsername(userData.username || '')
    setEmail(userData.email || '')
  }, [userData])

  const handleChangeFirstname = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setFirstname(value)
    setErrors((prev) => ({ ...prev, firstname: validateRequired(value, 'Nombre') }))
  }

  const handleChangeLastname = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setLastname(value)
    setErrors((prev) => ({ ...prev, lastname: validateRequired(value, 'Apellido') }))
  }

  const handleChangeUsername = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setUsername(value)
    setErrors((prev) => ({ ...prev, username: validateRequired(value, 'Usuario') }))
  }

  const handleChangeEmail = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setEmail(value)
    setErrors((prev) => ({ ...prev, email: validateRequired(value, 'Email') }))
  }

  const isFormValid = () => {
    return !validateRequired(firstname) &&
      !validateRequired(lastname) &&
      !validateRequired(email) &&
      !validateRequired(username) &&
      Object.values(errors).every((error) => error === '')
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaveError('')
    if (!isFormValid()) {
      setErrors({
        firstname: validateRequired(firstname, 'Nombre'),
        lastname: validateRequired(lastname, 'Apellido'),
        username: validateRequired(username, 'Nombre de usuario'),
        email: validateRequired(email, 'Email')
      })
      return
    }

    setSaving(true)
    try {
      await updateDataUser({ firstname, lastname, username, email })
      await reload()
      setShow({ error: false, success: true })
      setMessage('Perfil actualizado correctamente.')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'No se pudo actualizar el perfil.'
      setSaveError(errorMessage)
      setShow({ error: true, success: false })
      setMessage(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className='mx-auto grid w-full max-w-2xl place-items-center px-4 pb-24 lg:pb-6'>
        <SkeletonAccount />
      </div>
    )
  }

  return (
    <div className='mx-auto flex flex-col w-full max-w-2xl px-4 pb-24 lg:pb-6'>
      {profileError && (
        <div className='mb-4 w-full'>
          <ErrorState message={profileError} onRetry={reload} />
        </div>
      )}

      <Card className='w-full p-4 md:p-6'>
        <h1 className='mb-6 text-center text-2xl font-semibold text-ft-text dark:text-ft-text-dark'>Mi cuenta</h1>

        {saveError && <ErrorState message={saveError} />}

        <form className='space-y-4' onSubmit={handleSubmit} noValidate>
          <InputText placeholder='Nombre' error={errors.firstname} label='Nombre' onChange={handleChangeFirstname} value={firstname} inputId='firstname' />
          <InputText placeholder='Apellido' error={errors.lastname} label='Apellido' value={lastname} onChange={handleChangeLastname} inputId='lastname' />
          <InputText placeholder='usuario' error={errors.username} label='Nombre de usuario' value={username} onChange={handleChangeUsername} inputId='username' />
          <InputText placeholder='correo@ejemplo.com' error={errors.email} label='Email' onChange={handleChangeEmail} value={email} inputId='email' />
          <Button type='submit' disabled={!isFormValid() || saving} className='mt-4 w-full sm:w-auto'>
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </form>

        <div className='mt-8 space-y-6 border-t border-ft-border pt-6 dark:border-ft-border-dark'>
          <ThemePreferenceField />

          <section aria-labelledby='dashboard-prefs-heading'>
            <h2 id='dashboard-prefs-heading' className='text-sm font-semibold text-ft-text dark:text-ft-text-dark'>
              Preferencias del dashboard
            </h2>
            <label htmlFor='dashboard-savings-total' className='mt-3 flex min-h-touch items-start gap-3 text-sm text-ft-text dark:text-ft-text-dark'>
              <input
                id='dashboard-savings-total'
                type='checkbox'
                className='mt-1 h-4 w-4 accent-ft-primary'
                checked={showSavingsTotal}
                disabled={prefsLoading}
                onChange={(event) => toggleSavingsTotal(event.target.checked)}
              />
              <span>
                Mostrar total ahorrado en el dashboard
                {showSavingsTotal && savingsTotalArs != null && (
                  <span className='mt-1 block text-ft-text-muted dark:text-ft-text-muted-dark'>
                    Total actual: {formatMoney(savingsTotalArs, 'ARS')}
                  </span>
                )}
                {showSavingsTotal && conversionWarning && (
                  <span className='mt-1 block text-ft-warning dark:text-ft-warning-dark'>{conversionWarning}</span>
                )}
              </span>
            </label>
          </section>
        </div>
      </Card>

      <div className='mt-6 w-full'>
        <NotificationSettings />
      </div>

      <div className='mt-6 w-full'>
        <BiometricSettings />
      </div>

      {(show.success || show.error) && (
        <Popups
          showMessage={show.success || show.error}
          message={message}
          className={show.error ? 'bg-ft-danger/80 text-ft-text-dark' : 'bg-ft-success/80 text-ft-text-dark'}
          onClick={() => setShow({ error: false, success: false })}
        />
      )}
    </div>
  )
}
