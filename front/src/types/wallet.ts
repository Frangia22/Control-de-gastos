import type { CurrencyCode } from './currency'

export interface WalletPreset {
  id: number
  name: string
  status: boolean
}

export interface WalletBalance {
  currencyCode: CurrencyCode
  amount: number
}

export interface UserWallet {
  id: number
  idUser: number
  name: string
  idWalletPreset: number | null
  balances: WalletBalance[]
  totalConvertedArs: number | null
  conversionAvailable: boolean
  createdAt?: string
  transactions?: WalletTransaction[]
}

export type WalletTransactionType = 'deposit' | 'withdrawal'

export interface WalletTransaction {
  id: number
  idUser: number
  idUserWallet: number
  type: WalletTransactionType
  amount: number
  currencyCode: CurrencyCode
  date: string
  linkedMovementId: number | null
  transferGroupId: string | null
  notes: string | null
}

export interface SavingsTotalResponse {
  conversionStatus: 'ok' | 'unavailable'
  conversionMessage?: string
  savingsTotalArs: number | null
  walletsCount?: number
}

export interface WalletTransferPayload {
  fromWalletId: number
  toWalletId: number
  amount: number
  currencyCode: CurrencyCode
  date?: string
  notes?: string
  linkMonthlyFlow?: boolean
  idCategoryExpense?: number
  idCategoryIncome?: number
  idCategory?: number
  idWayToPay?: number
  detailExpense?: string
  detailIncome?: string
}

export interface WalletTransactionPayload {
  type: WalletTransactionType
  amount: number
  currencyCode: CurrencyCode
  date?: string
  notes?: string
  linkMonthlyFlow?: boolean
  idCategory?: number
  idWayToPay?: number
  detail?: string
}

export interface CreateWalletPayload {
  name: string
  idWalletPreset?: number | null
  initialBalances?: Array<{ currencyCode: CurrencyCode; amount: number }>
}
