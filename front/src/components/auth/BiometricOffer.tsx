import { useEffect, useRef, useState } from 'react'
import { startRegistration } from '@simplewebauthn/browser'
import type { PublicKeyCredentialCreationOptionsJSON } from '@simplewebauthn/browser'
import { Button } from '../ui/Button'
import { createRegistrationOptions, currentDeviceLabel, verifyRegistration } from '../../services/biometric'
import { dismissBiometricOffer, setBiometricEnabled } from '../../storage/biometricDevice'

const FAILURE_MESSAGE = 'No pudimos activar la huella. Podés hacerlo después desde Cuenta.'

interface BiometricOfferProps {
  onContinue: () => void
}

const FAILURE_CONTINUE_MS = 1600

export function BiometricOffer ({ onContinue }: BiometricOfferProps) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const continueTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (continueTimer.current !== null) window.clearTimeout(continueTimer.current)
  }, [])

  const dismiss = () => {
    if (continueTimer.current !== null) window.clearTimeout(continueTimer.current)
    dismissBiometricOffer()
    onContinue()
  }

  const activate = async () => {
    if (continueTimer.current !== null) window.clearTimeout(continueTimer.current)
    setPending(true)
    setMessage('')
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
      onContinue()
    } catch {
      setMessage(FAILURE_MESSAGE)
      continueTimer.current = window.setTimeout(onContinue, FAILURE_CONTINUE_MS)
    } finally {
      setPending(false)
    }
  }

  return (
    <section aria-labelledby='biometric-offer-title' className='max-w-full'>
      <h2 id='biometric-offer-title' className='m-0 text-xl font-semibold text-ft-text dark:text-ft-text-dark'>
        ¿Querés ingresar con tu huella la próxima vez?
      </h2>
      <p className='m-0 mt-2 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
        También funciona con el rostro, el PIN o el patrón de este dispositivo.
      </p>
      <div className='mt-6 flex flex-col gap-3'>
        <Button type='button' className='w-full' disabled={pending} onClick={() => { void activate() }}>
          Activar
        </Button>
        <Button type='button' variant='secondary' className='w-full' disabled={pending} onClick={dismiss}>
          Ahora no
        </Button>
      </div>
      {message && (
        <p className='m-0 mt-4 text-sm text-ft-danger dark:text-ft-danger-dark' role='alert'>{message}</p>
      )}
    </section>
  )
}
