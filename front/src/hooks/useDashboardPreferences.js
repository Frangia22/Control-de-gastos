import { useCallback, useEffect, useState } from 'react'
import {
  getDashboardPreferences,
  updateDashboardPreferences,
  getSavingsTotal
} from '../services/savings'

export function useDashboardPreferences () {
  const [showSavingsTotal, setShowSavingsTotal] = useState(false)
  const [savingsTotalArs, setSavingsTotalArs] = useState(null)
  const [conversionWarning, setConversionWarning] = useState('')
  const [loading, setLoading] = useState(true)

  const refreshSavingsTotal = useCallback(async () => {
    try {
      const total = await getSavingsTotal()
      if (total.conversionStatus === 'unavailable') {
        setSavingsTotalArs(null)
        setConversionWarning(total.conversionMessage || 'No se pudo calcular el total ahorrado.')
      } else {
        setSavingsTotalArs(total.savingsTotalArs ?? 0)
        setConversionWarning('')
      }
    } catch (err) {
      setSavingsTotalArs(null)
      setConversionWarning(err.message)
    }
  }, [])

  const loadPreferences = useCallback(async () => {
    setLoading(true)
    try {
      const prefs = await getDashboardPreferences()
      const enabled = Boolean(prefs.showSavingsTotalOnDashboard)
      setShowSavingsTotal(enabled)
      if (enabled) {
        await refreshSavingsTotal()
      } else {
        setSavingsTotalArs(null)
        setConversionWarning('')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [refreshSavingsTotal])

  const toggleSavingsTotal = useCallback(async (enabled) => {
    const prefs = await updateDashboardPreferences({ showSavingsTotalOnDashboard: enabled })
    setShowSavingsTotal(Boolean(prefs.showSavingsTotalOnDashboard))
    if (prefs.showSavingsTotalOnDashboard) {
      await refreshSavingsTotal()
    } else {
      setSavingsTotalArs(null)
      setConversionWarning('')
    }
  }, [refreshSavingsTotal])

  useEffect(() => {
    loadPreferences()
  }, [loadPreferences])

  return {
    showSavingsTotal,
    savingsTotalArs,
    conversionWarning,
    loading,
    toggleSavingsTotal,
    refreshSavingsTotal
  }
}
