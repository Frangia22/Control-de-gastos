import type {
  BiometricConfig,
  BiometricCredential,
  BiometricOptionsResponse,
  BiometricRegistrationResult,
  BiometricSession
} from '../types/biometric'

const API_URL = (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? ''

interface ErrorPayload {
  message?: string
  error?: string
}

async function request<T> (path: string, init: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  }
  if (auth) {
    headers.Authorization = `Bearer ${window.localStorage.getItem('token') ?? ''}`
  }
  const response = await fetch(`${API_URL}auth/webauthn${path}`, { ...init, headers })
  let payload: ErrorPayload = {}
  try {
    payload = await response.json()
  } catch {
    payload = {}
  }
  if (!response.ok) {
    throw new Error(payload.message || payload.error || 'No se pudo completar la operación.')
  }
  return payload as T
}

export function getBiometricConfig (): Promise<BiometricConfig> {
  return request<BiometricConfig>('/config')
}

export function createRegistrationOptions (): Promise<BiometricOptionsResponse> {
  return request<BiometricOptionsResponse>('/registration/options', { method: 'POST', body: '{}' }, true)
}

export function verifyRegistration (body: {
  challengeId: string
  response: unknown
  deviceLabel: string
}): Promise<BiometricRegistrationResult> {
  return request<BiometricRegistrationResult>('/registration/verify', {
    method: 'POST',
    body: JSON.stringify(body)
  }, true)
}

export function createAuthenticationOptions (): Promise<BiometricOptionsResponse> {
  return request<BiometricOptionsResponse>('/authentication/options', { method: 'POST', body: '{}' })
}

export function verifyAuthentication (body: {
  challengeId: string
  response: unknown
}): Promise<BiometricSession> {
  return request<BiometricSession>('/authentication/verify', {
    method: 'POST',
    body: JSON.stringify(body)
  })
}

export function listCredentials (): Promise<BiometricCredential[]> {
  return request<BiometricCredential[]>('/credentials', {}, true)
}

export function revokeCredential (id: number | string): Promise<{ message: string }> {
  return request<{ message: string }>(`/credentials/${id}`, { method: 'DELETE' }, true)
}

export function buildDeviceLabel (userAgent = '', platform = ''): string {
  const source = platform || userAgent
  if (/android/i.test(source)) return 'Android'
  if (/iPhone|iPad|iOS/i.test(source)) return 'iPhone'
  if (/Mac/i.test(source)) return 'Mac'
  if (/Win/i.test(source)) return 'Windows'
  const trimmed = source.replace(/\s+/g, ' ').trim()
  return (trimmed || 'Dispositivo').slice(0, 64)
}

export function currentDeviceLabel (): string {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  return buildDeviceLabel(nav.userAgent || '', nav.userAgentData?.platform || '')
}
