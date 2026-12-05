import { useCallback, useEffect, useState } from 'react'
import { getPendingExpenses } from '../services/movements'
import type { PendingExpensesData } from '../types/dashboard'

export function usePendingExpenses (size = 3) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [data, setData] = useState<PendingExpensesData | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setAttempt((current) => current + 1)
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    getPendingExpenses({ size })
      .then((next) => {
        if (!active) return
        setData(next as PendingExpensesData)
        setLoading(false)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setData(null)
        setError(cause instanceof Error ? cause : new Error('No pudimos cargar tus pendientes'))
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [size, attempt])

  return { loading, error, data, retry }
}
