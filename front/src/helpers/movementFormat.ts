const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const SUPPORTED_CURRENCIES = ['ARS', 'USD', 'EUR']

export type MoneySign = 'expense' | 'income'

/**
 * Formats an amount in es-AR for the given currency. With a sign, expenses get “−” and
 * incomes get “+”. A value that is not a number is returned as text, never as “NaN”.
 */
export interface FormatMoneyOptions {
  /** Shows whole pesos (no cents) for ARS; other currencies keep their decimals. */
  whole?: boolean
}

export function formatMoney (amount: unknown, currencyCode = 'ARS', sign?: MoneySign, options: FormatMoneyOptions = {}): string {
  if (amount === null || amount === undefined) return ''
  const value = Number(amount)
  if (!Number.isFinite(value)) return String(amount)

  const currency = SUPPORTED_CURRENCIES.includes(currencyCode) ? currencyCode : 'ARS'
  // ICU versions disagree on the euro sign in es-AR (“EUR” vs “€”); pin it.
  const digits = options.whole && currency === 'ARS' ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}
  const formatted = new Intl.NumberFormat('es-AR', { style: 'currency', currency, ...digits }).format(Math.abs(value)).replace(/^EUR/, '€')
  if (sign === 'expense') return `−${formatted}`
  if (sign === 'income') return `+${formatted}`
  return value < 0 ? `−${formatted}` : formatted
}

const parseDay = (isoDate: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate ?? '')
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/** “Hoy”, “Ayer” or “15 ago” (plus the year when it is not the current one). */
export function dayLabel (isoDate: string, today: Date = new Date()): string {
  const day = parseDay(isoDate)
  if (!day) return 'Sin fecha'

  const diffDays = Math.round((startOfDay(today) - startOfDay(day)) / 86_400_000)
  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Ayer'

  const label = `${day.getDate()} ${MONTHS[day.getMonth()]}`
  return day.getFullYear() === today.getFullYear() ? label : `${label} ${day.getFullYear()}`
}

export interface DayGroup<T> {
  key: string
  label: string
  items: T[]
}

/** Groups consecutive rows that fall on the same day, keeping the incoming order. */
export function groupByDay<T extends { date?: unknown }> (rows: T[], today: Date = new Date()): Array<DayGroup<T>> {
  const groups: Array<DayGroup<T>> = []
  for (const row of rows) {
    const key = String(row.date ?? '').slice(0, 10)
    const last = groups[groups.length - 1]
    if (last && last.key === key) {
      last.items.push(row)
    } else {
      groups.push({ key, label: dayLabel(key, today), items: [row] })
    }
  }
  return groups
}
