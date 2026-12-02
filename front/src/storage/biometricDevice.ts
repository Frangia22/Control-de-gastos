export const BIOMETRIC_ENABLED_KEY = 'ft:biometric.enabled'
export const BIOMETRIC_CREDENTIAL_ID_KEY = 'ft:biometric.credentialId'
export const BIOMETRIC_OFFER_DISMISSED_KEY = 'ft:biometric.offerDismissed'

export function isBiometricEnabled (): boolean {
  return localStorage.getItem(BIOMETRIC_ENABLED_KEY) === 'true'
}

export function getBiometricCredentialId (): string | null {
  return localStorage.getItem(BIOMETRIC_CREDENTIAL_ID_KEY)
}

export function setBiometricEnabled (credentialId: string): void {
  localStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true')
  localStorage.setItem(BIOMETRIC_CREDENTIAL_ID_KEY, credentialId)
}

export function clearBiometricDevice (): void {
  localStorage.removeItem(BIOMETRIC_ENABLED_KEY)
  localStorage.removeItem(BIOMETRIC_CREDENTIAL_ID_KEY)
}

export function isOfferDismissed (): boolean {
  return localStorage.getItem(BIOMETRIC_OFFER_DISMISSED_KEY) === 'true'
}

export function dismissBiometricOffer (): void {
  localStorage.setItem(BIOMETRIC_OFFER_DISMISSED_KEY, 'true')
}
