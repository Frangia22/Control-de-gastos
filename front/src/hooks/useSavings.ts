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
import type {
  CreateWalletPayload,
  UserWallet,
  WalletPreset,
  WalletTransactionPayload,
  WalletTransferPayload
} from '../types'

export function useSavings () {
  const [wallets, setWallets] = useState<UserWallet[]>([])
  const [presets, setPresets] = useState<WalletPreset[]>([])
  const [selectedWallet, setSelectedWallet] = useState<UserWallet | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshWallets = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getWallets()
      setWallets(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar wallets.')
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

  const openWallet = useCallback(async (walletId: number) => {
    setLoading(true)
    setError('')
    try {
      const wallet = await getWalletById(walletId)
      setSelectedWallet(wallet)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al abrir la wallet.')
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
    createWallet: (payload: CreateWalletPayload) => createWallet(payload),
    renameWallet,
    deleteWallet,
    registerWalletTransaction: (walletId: number, payload: WalletTransactionPayload) =>
      registerWalletTransaction(walletId, payload),
    transferBetweenWallets: (payload: WalletTransferPayload) => transferBetweenWallets(payload)
  }
}
