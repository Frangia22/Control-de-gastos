import { useEffect, useState, type FormEvent } from 'react'
import { BiometricSettings } from '../components/account/BiometricSettings'
import { ThemePreferenceField } from '../components/account/ThemePreferenceField'
import { NotificationSettings } from '../components/NotificationSettings'
import { InputText, Password } from '../components/Input'
import { Popups } from '../components/Popups'
import { SkeletonAccount } from '../components/skeletons/SkeletonAccount'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ErrorState } from '../components/ui/ErrorState'
import { PageContainer, PageHeader } from '../components/ui/PageLayout'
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
  const [currentPassword, setCurrentPassword] = useState('')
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

  // Changing the email or the username changes who signs in, so the server asks
  // for the current password to confirm it.
  const sameText = (left: string, right?: string) => left.trim().toLowerCase() === (right || '').trim().toLowerCase()
  const identityChanged = Boolean(userData) &&
    (!sameText(email, userData?.email) || !sameText(username, userData?.username))

  const isFormValid = () => {
    return !validateRequired(firstname) &&
      (!identityChanged || currentPassword !== '') &&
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
      await updateDataUser(identityChanged
        ? { firstname, lastname, username, email, password: currentPassword }
        : { firstname, lastname, username, email })
      setCurrentPassword('')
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
      <PageContainer width='2xl'>
        <SkeletonAccount />
      </PageContainer>
    )
  }

  return (
    <PageContainer width='2xl'>
      <PageHeader title='Mi cuenta' description='Tus datos, el tema y las preferencias de la app.' />

      {profileError && (
        <ErrorState message={profileError} onRetry={reload} />
      )}

      <Card className='w-full p-5 md:p-6'>
        <h2 className='m-0 mb-5 text-lg font-semibold tracking-tight'>Datos personales</h2>
        {saveError && <div className='mb-4'><ErrorState message={saveError} /></div>}

        <form className='space-y-4' onSubmit={handleSubmit} noValidate>
          <InputText placeholder='Nombre' error={errors.firstname} label='Nombre' onChange={handleChangeFirstname} value={firstname} inputId='firstname' />
          <InputText placeholder='Apellido' error={errors.lastname} label='Apellido' value={lastname} onChange={handleChangeLastname} inputId='lastname' />
          <InputText placeholder='usuario' error={errors.username} label='Nombre de usuario' value={username} onChange={handleChangeUsername} inputId='username' />
          <InputText placeholder='correo@ejemplo.com' error={errors.email} label='Email' onChange={handleChangeEmail} value={email} inputId='email' />
          {identityChanged && (
            <Password
              label='Contraseña actual'
              autoComplete='current-password'
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          )}
          <Button type='submit' disabled={!isFormValid() || saving} className='mt-4 w-full sm:w-auto'>
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </form>

        <div className='mt-8 space-y-6 border-t border-ft-border pt-6 dark:border-ft-border-dark'>
          <ThemePreferenceField />

          <section aria-labelledby='dashboard-prefs-heading'>
            <h2 id='dashboard-prefs-heading' className='m-0 mb-3 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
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

      <NotificationSettings />

      <BiometricSettings />

      {(show.success || show.error) && (
        <Popups
          showMessage={show.success || show.error}
          message={message}
          tone={show.error ? 'error' : 'success'}
          onClick={() => setShow({ error: false, success: false })}
        />
      )}
    </PageContainer>
  )
}
