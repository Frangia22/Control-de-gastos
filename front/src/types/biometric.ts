export interface BiometricConfig {
  enabled: boolean
}

export interface BiometricCredential {
  id: number
  deviceLabel: string
  createdAt: string
  lastUsedAt: string | null
}

export interface BiometricOptionsResponse {
  challengeId: string
  options: Record<string, unknown>
}

export interface BiometricSession {
  token: string
  decodedToken: {
    idUser: number
    username: string
    rol: string
    permissions: string[]
  }
}

export interface BiometricRegistrationResult {
  id: number
  deviceLabel: string
  createdAt: string
}
