/** Moneda original del movimiento */
export type { CurrencyCode } from './currency'
import type { CurrencyCode } from './currency'

export interface Movement {
  id: number
  date: string
  detail: string
  amount: number
  currencyCode: CurrencyCode
  idUser: number
  idMovementType: 1 | 2
  idWayToPay: number
  idCategory?: number | null
  status?: boolean
  reference?: string | null
  notes?: string | null
}
