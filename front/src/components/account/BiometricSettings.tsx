import { useCallback, useEffect, useState } from 'react'
import { startRegistration } from '@simplewebauthn/browser'
import type { PublicKeyCredentialCreationOptionsJSON } from '@simplewebauthn/browser'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { useBiometricSupport } from '../../hooks/useBiometricSupport'
import {
  createRegistrationOptions,
  currentDeviceLabel,
  listCredentials,
  revokeCredential,
  verifyRegistration
} from '../../services/biometric'
import type { BiometricCredential } from '../../types/biometric'
import {
  clearBiometricDevice,
  getBiometricCredentialId,
  isBiometricEnabled,
  setBiometricEnabled
} from '../../storage/biometricDevice'

const ACTIVATION_FAILURE = 'No pudimos activar la huella. Podés hacerlo después desde Cuenta.'

function deviceStillActivated (rows: BiometricCredential[]): boolean {
  if (!isBiometricEnabled()) return false
  const localId = getBiometricCredentialId()
  const listed = rows.some((row) => String(row.id) === localId)
  if (!listed) {
    clearBiometricDevice()
    return false
  }
  return true
}

function isCancellation (error: unknown): boolean {
  return error instanceof Error && error.name === 'NotAllowedError'
}

function formatWhen (value: string | null): string {
  if (!value) return 'Sin uso'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Sin uso'
  return new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' }).format(date)
}

export function BiometricSettings () {
  const { supported, loading } = useBiometricSupport()
  const [credentials, setCredentials] = useState<BiometricCredential[]>([])
  const [enabledHere, setEnabledHere] = useState(isBiometricEnabled())
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const rememberRows = useCallback((rows: BiometricCredential[]) => {
    setCredentials(rows)
    setEnabledHere(deviceStillActivated(rows))
  }, [])

  const load = useCallback(async () => {
    rememberRows(await listCredentials())
  }, [rememberRows])

  useEffect(() => {
    if (!supported) return
    let cancelled = false
    listCredentials()
      .then((rows) => {
        if (!cancelled) rememberRows(rows)
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : ACTIVATION_FAILURE)
        }
      })
    return () => {
      cancelled = true
    }
  }, [rememberRows, supported])

  if (loading || !supported) return null

  const activate = async () => {
    setError('')
    setBusy(true)
    try {
      const options = await createRegistrationOptions()
      const response = await startRegistration({
        optionsJSON: options.options as unknown as PublicKeyCredentialCreationOptionsJSON
      })
      const created = await verifyRegistration({
        challengeId: options.challengeId,
        response,
        deviceLabel: currentDeviceLabel()
      })
      setBiometricEnabled(String(created.id))
      setEnabledHere(true)
      await load()
    } catch (caught) {
      if (isCancellation(caught)) return
      setError(caught instanceof Error ? caught.message : ACTIVATION_FAILURE)
    } finally {
      setBusy(false)
    }
  }

  const confirmRevoke = async (credential: BiometricCredential) => {
    setError('')
    setBusy(true)
    try {
      await revokeCredential(credential.id)
      if (getBiometricCredentialId() === String(credential.id)) {
        clearBiometricDevice()
        setEnabledHere(false)
      }
      setPendingId(null)
      await load()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No pudimos quitar el dispositivo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className='w-full max-w-full p-4'>
      <section aria-labelledby='biometric-settings-title'>
        <h2 id='biometric-settings-title' className='m-0 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>
          Ingreso con huella
        </h2>
        {credentials.length === 0 && (
          <p className='m-0 mt-3 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            Todavía no hay dispositivos con huella.
          </p>
        )}
        {credentials.length > 0 && (
          <ul className='m-0 mt-4 list-none space-y-3 p-0'>
            {credentials.map((credential) => (
              <li key={credential.id} className='max-w-full rounded-ft-lg border border-ft-border p-3 dark:border-ft-border-dark'>
                <p className='m-0 font-medium text-ft-text dark:text-ft-text-dark'>{credential.deviceLabel}</p>
                <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
                  Alta: <time dateTime={credential.createdAt}>{formatWhen(credential.createdAt)}</time>
                </p>
                <p className='m-0 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
                  Último uso: {credential.lastUsedAt
                    ? <time dateTime={credential.lastUsedAt}>{formatWhen(credential.lastUsedAt)}</time>
                    : 'Sin uso'}
                </p>
                {pendingId === credential.id
                  ? (
                    <div className='mt-3 flex flex-wrap gap-2'>
                      <p className='m-0 w-full text-sm text-ft-text dark:text-ft-text-dark'>¿Quitar {credential.deviceLabel}?</p>
                      <Button
                        type='button'
                        variant='destructive'
                        disabled={busy}
                        onClick={() => { void confirmRevoke(credential) }}
                      >
                        Quitar
                      </Button>
                      <Button type='button' variant='secondary' disabled={busy} onClick={() => setPendingId(null)}>
                        Cancelar
                      </Button>
                    </div>
                    )
                  : (
                    <Button
                      type='button'
                      variant='secondary'
                      className='mt-3'
                      aria-label={`Quitar ${credential.deviceLabel}`}
                      onClick={() => setPendingId(credential.id)}
                    >
                      Quitar
                    </Button>
                    )}
              </li>
            ))}
          </ul>
        )}
        {!enabledHere && (
          <Button type='button' className='mt-4 w-full sm:w-auto' disabled={busy} onClick={() => { void activate() }}>
            Activar en este dispositivo
          </Button>
        )}
        {error && <p className='m-0 mt-3 text-sm text-ft-danger' role='alert'>{error}</p>}
      </section>
    </Card>
  )
}
