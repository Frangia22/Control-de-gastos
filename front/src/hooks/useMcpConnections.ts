import { useCallback, useEffect, useState } from 'react'
import { listConnections, revokeConnection } from '../services/mcpConnections'
import type { McpConnection } from '../types'

export function useMcpConnections () {
  const [connections, setConnections] = useState<McpConnection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await listConnections()
      setConnections(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar las conexiones.')
      setConnections([])
    } finally {
      setLoading(false)
    }
  }, [])

  const revoke = useCallback(async (authorizationId: number) => {
    setError('')
    try {
      await revokeConnection(authorizationId)
      setConnections((current) => current.filter((item) => item.id !== authorizationId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo revocar la conexión.')
      throw err
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    connections,
    loading,
    error,
    refresh,
    revoke
  }
}
