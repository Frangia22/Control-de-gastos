import { useState } from 'react'
import { useContext } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { startAuthentication } from '@simplewebauthn/browser'
import type { PublicKeyCredentialRequestOptionsJSON } from '@simplewebauthn/browser'
import { AuthContext } from '../../context/useAuth'
import { useBiometricSupport } from '../../hooks/useBiometricSupport'
import { createAuthenticationOptions, verifyAuthentication } from '../../services/biometric'
import { isBiometricEnabled } from '../../storage/biometricDevice'
import { buildPostLoginRedirect } from '../../utils/authRedirect'
import { Button } from '../ui/Button'

function isCancellation (error: unknown): boolean {
  return error instanceof Error && error.name === 'NotAllowedError'
}

export function BiometricSignInButton () {
  const { supported, loading } = useBiometricSupport()
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const enabled = isBiometricEnabled()

  if (loading || !supported || !enabled) return null

  const signInWithBiometric = async () => {
    setError('')
    setPending(true)
    try {
      const options = await createAuthenticationOptions()
      const response = await startAuthentication({
        optionsJSON: options.options as unknown as PublicKeyCredentialRequestOptionsJSON
      })
      const session = await verifyAuthentication({
        challengeId: options.challengeId,
        response
      })
      const { idUser, username, rol, permissions } = session.decodedToken
      login({ idUser, username, rol, permissions, token: session.token })
      buildPostLoginRedirect(searchParams.get('next'), session.token, navigate)
    } catch (caught) {
      if (!isCancellation(caught)) {
        const message = caught instanceof Error
          ? caught.message
          : 'No pudimos verificar tu huella. Ingresá con tu contraseña.'
        setError(message)
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <div className='mb-5'>
      <Button
        type='button'
        className='w-full'
        disabled={pending}
        onClick={() => { void signInWithBiometric() }}
      >
        Ingresar con huella
      </Button>
      {error && (
        <p className='m-0 mt-2 text-sm text-ft-danger dark:text-ft-danger-dark' role='alert'>{error}</p>
      )}
    </div>
  )
}
