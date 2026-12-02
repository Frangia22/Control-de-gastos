import { useEffect, useState } from 'react'
import { browserSupportsWebAuthn, platformAuthenticatorIsAvailable } from '@simplewebauthn/browser'
import { getBiometricConfig } from '../services/biometric'

export function useBiometricSupport () {
  const [supported, setSupported] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function detect () {
      try {
        const browserOk = browserSupportsWebAuthn()
        const [config, platformOk] = await Promise.all([
          getBiometricConfig(),
          browserOk ? platformAuthenticatorIsAvailable() : Promise.resolve(false)
        ])
        if (!cancelled) {
          setSupported(Boolean(config.enabled && browserOk && platformOk))
        }
      } catch {
        if (!cancelled) setSupported(false)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void detect()
    return () => {
      cancelled = true
    }
  }, [])

  return { supported, loading }
}
