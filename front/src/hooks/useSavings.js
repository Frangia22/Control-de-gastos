import { useCallback, useEffect, useState } from 'react'
import {
  getWallets,
  getWalletById,
  createWallet,
  renameWallet,
  deleteWallet,
  registerWalletTransaction,
  transferBetweenWallets,
  getWalletPresets
} from '../services/savings'

export function useSavings () {
  const [wallets, setWallets] = useState([])
  const [presets, setPresets] = useState([])
  const [selectedWallet, setSelectedWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshWallets = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getWallets()
      setWallets(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
      setWallets([])
    } finally {
      setLoading(false)
    }
  }, [])

  const loadPresets = useCallback(async () => {
    try {
      const data = await getWalletPresets()
      setPresets(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(err)
    }
  }, [])

  const openWallet = useCallback(async (walletId) => {
    setLoading(true)
    setError('')
    try {
      const wallet = await getWalletById(walletId)
      setSelectedWallet(wallet)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const closeWallet = useCallback(() => {
    setSelectedWallet(null)
  }, [])

  useEffect(() => {
    refreshWallets()
    loadPresets()
  }, [refreshWallets, loadPresets])

  return {
    wallets,
    presets,
    selectedWallet,
    loading,
    error,
    refreshWallets,
    openWallet,
    closeWallet,
    createWallet,
    renameWallet,
    deleteWallet,
    registerWalletTransaction,
    transferBetweenWallets
  }
}
