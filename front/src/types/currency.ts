export type CurrencyCode = 'ARS' | 'USD' | 'EUR'

export interface Currency {
  id: number
  code: CurrencyCode
  name: string
  symbol: string
  status: boolean
}
