import { useCallback, useMemo, useState } from 'react'
import { getOnboardingDismissed, getStoredUserId, setOnboardingDismissed } from '../storage/uiPreferences'
import type { McpConnectionItem } from './useMcpConnections'

export interface OnboardingStep {
  id: string
  label: string
  completed: boolean
}

export function useAiConnectionsOnboarding (connections: McpConnectionItem[]) {
  const userId = getStoredUserId()
  const [dismissed, setDismissed] = useState(() => (userId ? getOnboardingDismissed(userId) : false))

  const hasConnection = connections.length > 0

  const steps = useMemo<OnboardingStep[]>(() => [
    { id: 'choose-method', label: 'Elegí OAuth o token de acceso', completed: true },
    { id: 'complete-connection', label: 'Completá la conexión en esta pantalla', completed: hasConnection },
    { id: 'test-client', label: 'Probá una consulta en tu cliente (ej. Cursor)', completed: hasConnection }
  ], [hasConnection])

  const visible = !dismissed

  const dismiss = useCallback(() => {
    if (!userId) return
    setOnboardingDismissed(userId, true)
    setDismissed(true)
  }, [userId])

  const showAgain = useCallback(() => {
    if (!userId) return
    setOnboardingDismissed(userId, false)
    setDismissed(false)
  }, [userId])

  return { visible, dismissed, steps, dismiss, showAgain }
}
