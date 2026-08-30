import { useCallback, useEffect, useState } from 'react'
import {
  listConnections,
  revokeConnection,
  listPersonalAccessTokens,
  createPersonalAccessToken,
  revokePersonalAccessToken,
  getMcpSetup
} from '../services/mcpConnections'
import type {
  McpConnection,
  McpPersonalAccessToken,
  McpPersonalAccessTokenCreated,
  McpSetupResponse
} from '../types'

export type McpConnectionItem =
  | (McpConnection & { connectionType: 'oauth' })
  | (McpPersonalAccessToken & { connectionType: 'pat' })

export function useMcpConnections () {
  const [connections, setConnections] = useState<McpConnectionItem[]>([])
  const [setup, setSetup] = useState<McpSetupResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [oauthConnections, patTokens, setupData] = await Promise.all([
        listConnections(),
        listPersonalAccessTokens(),
        getMcpSetup()
      ])

      const oauthItems: McpConnectionItem[] = (Array.isArray(oauthConnections) ? oauthConnections : []).map((item) => ({
        ...item,
        connectionType: 'oauth' as const
      }))
      const patItems: McpConnectionItem[] = (Array.isArray(patTokens) ? patTokens : []).map((item) => ({
        ...item,
        connectionType: 'pat' as const
      }))

      setConnections([...oauthItems, ...patItems].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ))
      setSetup(setupData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar las conexiones.')
      setConnections([])
      setSetup(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const revoke = useCallback(async (item: McpConnectionItem) => {
    setError('')
    try {
      if (item.connectionType === 'oauth') {
        await revokeConnection(item.id)
      } else {
        await revokePersonalAccessToken(item.id)
      }
      setConnections((current) => current.filter((entry) => !(entry.connectionType === item.connectionType && entry.id === item.id)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo revocar la conexión.')
      throw err
    }
  }, [])

  const createPat = useCallback(async (label: string): Promise<McpPersonalAccessTokenCreated> => {
    setError('')
    const created = await createPersonalAccessToken(label)
    setConnections((current) => [
      { ...created, connectionType: 'pat' as const },
      ...current
    ])
    return created
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    connections,
    setup,
    loading,
    error,
    refresh,
    revoke,
    createPat
  }
}
