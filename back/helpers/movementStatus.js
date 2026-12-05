const { Op, Sequelize } = require('sequelize')

// `Movements.status` is a VARCHAR. The web stores text ('Pagado', 'Pendiente',
// 'No pagado'); the MCP stores a boolean that lands as '1' / '0'.
// Comparing the column with `= false` makes MySQL cast every non-numeric text to 0,
// so the filter has to compare the stored text explicitly.
const PAID_VALUES = ['Pagado', '1', 'true']
const PENDING_VALUES = ['Pendiente', 'No pagado', '0', 'false']

const statusClause = (values) => Sequelize.where(
  Sequelize.col('Movement.status'),
  { [Op.in]: values }
)

const paidStatusClause = () => statusClause(PAID_VALUES)
const pendingStatusClause = () => statusClause(PENDING_VALUES)

// true when paid, false when still due, null when the value says nothing.
// An unknown value must never be read as paid.
const paymentStatusOf = (value) => {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') {
    if (value === 1) return true
    if (value === 0) return false
    return null
  }
  if (typeof value !== 'string') return null
  const key = value.trim().toLowerCase()
  if (PAID_VALUES.some((paid) => paid.toLowerCase() === key)) return true
  if (PENDING_VALUES.some((pending) => pending.toLowerCase() === key)) return false
  return null
}

// The text the web stores. Use it whenever a boolean (MCP, internal flows)
// has to be written to `Movements.status`, so every writer leaves the same value.
const paymentStatusText = (paid) => (paid ? 'Pagado' : 'Pendiente')

module.exports = { PAID_VALUES, PENDING_VALUES, paidStatusClause, pendingStatusClause, paymentStatusOf, paymentStatusText }
