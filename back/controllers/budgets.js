const { budgetsService } = require('../services')
const { getAuthenticatedUserId } = require('../helpers/tenant')
const { sendServiceError } = require('../helpers/httpError')

const createBudget = async (req, res) => {
  try {
    const budget = await budgetsService.createBudget(getAuthenticatedUserId(req), req.body)
    res.status(201).json(budget)
  } catch (error) {
    sendServiceError(res, error, 'Error creating budget')
  }
}

const getBudgets = async (req, res) => {
  try {
    const budgets = await budgetsService.getBudgets(req)
    res.status(200).json(budgets)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching budgets' })
  }
}

const updateBudget = async (req, res) => {
  try {
    const budget = await budgetsService.updateBudget(req.params.id, getAuthenticatedUserId(req), req.body)
    if (budget) {
      res.status(200).json(budget)
    } else {
      res.status(404).json({ error: 'Budget not found' })
    }
  } catch (error) {
    sendServiceError(res, error, 'Error updating budget')
  }
}

const deleteBudget = async (req, res) => {
  try {
    const count = await budgetsService.deleteBudget(req.params.id, getAuthenticatedUserId(req))
    if (count > 0) {
      res.status(200).json({ message: 'Budget deleted' })
    } else {
      res.status(404).json({ error: 'Budget not found' })
    }
  } catch (error) {
    sendServiceError(res, error, 'Error deleting budget')
  }
}

const getBudgetsStatus = async (req, res) => {
  try {
    const status = await budgetsService.getBudgetsStatus(req)
    res.status(200).json(status)
  } catch (error) {
    res.status(500).json({ error: 'Error fetching budgets status' })
  }
}

module.exports = {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget,
  getBudgetsStatus
}
