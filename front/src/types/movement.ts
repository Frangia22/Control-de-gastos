/** Moneda original del movimiento. PREVISTO Fase 1 — multi-moneda */
export type CurrencyCode = 'ARS' | 'USD' | 'EUR'

export interface Movement {
  id: number
  date: string
  detail: string
  amount: number
  idUser: number
  idMovementType: 1 | 2
  idWayToPay: number
  idCategory?: number | null
  status?: boolean
  reference?: string | null
  notes?: string | null
  /** PREVISTO Fase 1 — multi-moneda */
  currencyCode?: CurrencyCode
}
