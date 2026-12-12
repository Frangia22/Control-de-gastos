const { Op } = require('sequelize')

function movementSearchClause (search) {
  const term = String(search || '').trim()
  if (!term) return null
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(term)
  if (day) {
    const start = new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 0, 0, 0, 0)
    const end = new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 23, 59, 59, 999)
    if (!Number.isNaN(start.getTime())) {
      return { date: { [Op.between]: [start, end] } }
    }
  }
  const prefix = term.replace(/[%_\\]/g, '').slice(0, 120)
  if (!prefix) return null
  return { detail: { [Op.like]: `${prefix}%` } }
}

module.exports = { movementSearchClause }
