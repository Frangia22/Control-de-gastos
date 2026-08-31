import { useCallback, useEffect, useState } from 'react'
import { getDataUserByPk } from '../services/users'

export interface AccountProfile {
  id?: number
  firstname?: string
  lastname?: string
  username?: string
  email?: string
  status?: string
}

export function useAccountProfile () {
  const [userData, setUserData] = useState<AccountProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const user = await getDataUserByPk()
      setUserData(user)
    } catch (err) {
      setUserData(null)
      setError(err instanceof Error ? err.message : 'No se pudo cargar el perfil.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { userData, loading, error, reload }
}
