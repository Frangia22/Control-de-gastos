import { useEffect, useState } from 'react'
import { getCurrencies } from '../services/currencies'

const DEFAULT_CURRENCY = 'ARS'

export function useCurrencySelector (initialCode = DEFAULT_CURRENCY) {
  const [currencies, setCurrencies] = useState([])
  const [currencyCode, setCurrencyCode] = useState(initialCode)
  const [loading, setLoading] = useState(true)
  const [pendingCurrencyCode, setPendingCurrencyCode] = useState(null)
  const [showCurrencyConfirm, setShowCurrencyConfirm] = useState(false)

  useEffect(() => {
    getCurrencies()
      .then((data) => setCurrencies(data))
      .catch(() => setCurrencies([
        { code: 'ARS', name: 'Peso argentino', symbol: '$' },
        { code: 'USD', name: 'Dólar estadounidense', symbol: 'US$' },
        { code: 'EUR', name: 'Euro', symbol: '€' }
      ]))
      .finally(() => setLoading(false))
  }, [])

  const requestCurrencyChange = (newCode) => {
    if (newCode === currencyCode) return
    setPendingCurrencyCode(newCode)
    setShowCurrencyConfirm(true)
  }

  const confirmCurrencyChange = () => {
    if (pendingCurrencyCode) {
      setCurrencyCode(pendingCurrencyCode)
    }
    setPendingCurrencyCode(null)
    setShowCurrencyConfirm(false)
  }

  const cancelCurrencyChange = () => {
    setPendingCurrencyCode(null)
    setShowCurrencyConfirm(false)
  }

  const resetCurrency = (code = DEFAULT_CURRENCY) => {
    setCurrencyCode(code)
    setPendingCurrencyCode(null)
    setShowCurrencyConfirm(false)
  }

  return {
    currencies,
    currencyCode,
    setCurrencyCode: requestCurrencyChange,
    setCurrencyCodeDirect: setCurrencyCode,
    loading,
    showCurrencyConfirm,
    confirmCurrencyChange,
    cancelCurrencyChange,
    resetCurrency,
    pendingCurrencyCode
  }
}
