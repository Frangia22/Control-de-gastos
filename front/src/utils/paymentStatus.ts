const PAID = new Set(['pagado', '1', 'true'])
const PENDING = new Set(['pendiente', 'no pagado', '0', 'false'])

/**
 * `Movements.status` is stored as text by the web ('Pagado', 'Pendiente',
 * 'No pagado') and as 1/0 by the MCP. Returns true when paid, false when
 * still due, and undefined when the value says nothing: an unknown value
 * must never be shown as paid.
 */
export function normalizePaymentStatus (value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') {
    if (value === 1) return true
    if (value === 0) return false
    return undefined
  }
  if (typeof value !== 'string') return undefined
  const key = value.trim().toLowerCase()
  if (PAID.has(key)) return true
  if (PENDING.has(key)) return false
  return undefined
}
