const { movementsService } = require('../services')
const { getAuthenticatedUserId } = require('../helpers/tenant')

const handleAuthError = (error, res) => {
  if (error.statusCode === 401) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  if (error.statusCode === 403) {
    return res.status(403).json({ message: 'Forbidden' })
  }
  return null
}

const getAllMovements = async (req, res) => {
  try {
    const movements = await movementsService.getAllMovements(req, res)
    if (movements.dataRow.length > 0) {
      return res.status(200).json(movements)
    }
    const emptyBody = { message: 'there are no movements', dataRow: [] }
    if (movements.summary) emptyBody.summary = movements.summary
    return res.status(200).json(emptyBody)
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ error: error.message })
    }
    if (handleAuthError(error, res)) return
    res.status(404).json({ error: 'Movements not found' })
  }
}
const getOneMovement = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req)
    const movement = await movementsService.getOneMovement(req.params.id, userId)
    if (!movement) {
      return res.status(404).json({ error: 'Movement not found' })
    }
    res.status(200).json(movement)
    return movement
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(500).json({ error: 'Error fetching movement' })
  }
}
const getMovementTotalAndQuantity = async (req, res) => {
  try {
    const incomes = await movementsService.getMovementTotalAndQuantity(req, res)
    res.status(200).json(incomes)
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(404).json({ error: 'Movements not found' })
  }
}
const getBalance = async (req, res) => {
  try {
    const balance = await movementsService.getBalance(req, res)
    res.status(200).json(balance)
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ error: error.message })
    }
    if (handleAuthError(error, res)) return
    res.status(404).json({ error: 'Sorry, balance cannot calculate' })
  }
}
const getHistoryMovements = async (req, res) => {
  try {
    const historyAmountMovements = await movementsService.getTotalAmountForMonth(req, res)
    res.status(200).json(historyAmountMovements)
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(404).json({ error: 'Sorry, balance cannot calculate' })
  }
}
const getLastIncome = async (req, res) => {
  try {
    const lastIncome = await movementsService.getLastIncome(req, res)
    lastIncome.length > 0
      ? res.status(200).json(lastIncome)
      : res.status(200).json({ message: 'there are no movements', dataRow: [] })
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(404).json({ error: 'Last income not found' })
  }
}
const getLastExpense = async (req, res) => {
  try {
    const lastExpense = await movementsService.getLastExpense(req, res)
    lastExpense.length > 0
      ? res.status(200).json(lastExpense)
      : res.status(200).json({ message: 'there are no movements', dataRow: [] })
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(404).json({ error: 'Last expense not found' })
  }
}
const createMovement = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req)
    const movement = await movementsService.createMovement(req.body, userId)
    if (movement) {
      res.status(200).json({ message: 'Movement created' })
    }
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(500).json({ error: 'Movement creation error' })
  }
}
const updateMovement = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req)
    const movementUpdated = await movementsService.updatedMovement(req.params.id, req.body, userId)
    movementUpdated
      ? res.status(200).json({ message: 'Movement updated' })
      : res.status(404).json({ error: 'Movement not found' })
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(500).json({ error: 'Movement update error' })
  }
}
const deleteMovement = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req)
    const deleteCount = await movementsService.deleteMovement(req.params.id, userId)
    deleteCount > 0
      ? res.status(200).json({ message: 'Movement/s deleted', count: deleteCount })
      : res.status(404).json({ error: 'Movement/s not found' })
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(500).json({ error: 'Movement delete error' })
  }
}

const getExpensesByCategory = async (req, res) => {
  try {
    const expenses = await movementsService.getExpensesByCategory(req, res)
    res.status(200).json(expenses)
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(500).json({ error: 'Error fetching expenses by category' })
  }
}

const getBreakdown = async (req, res) => {
  const by = req.query.by || 'category'
  if (by === 'day') return getMonthlyStats(req, res)
  if (by === 'category') return getExpensesByCategory(req, res)
  return res.status(400).json({ error: 'El desglose tiene que ser category o day.' })
}
const getMonthlyStats = async (req, res) => {
  try {
    const stats = await movementsService.getMonthlyStats(req, res)
    res.status(200).json(stats)
  } catch (error) {
    if (handleAuthError(error, res)) return
    res.status(500).json({ error: 'Error fetching monthly statistics' })
  }
}

module.exports = {
  getAllMovements,
  getOneMovement,
  getMovementTotalAndQuantity,
  getBalance,
  getHistoryMovements,
  getLastIncome,
  getLastExpense,
  createMovement,
  updateMovement,
  deleteMovement,
  getExpensesByCategory,
  getMonthlyStats,
  getBreakdown
}
