const { budgetsService } = require('../services')

const createBudget = async (req, res) => {
  try {
    const budget = await budgetsService.createBudget({ ...req.body, idUser: req.user.idUser })
    res.status(201).json(budget)
  } catch (error) {
    res.status(500).json({ error: 'Error creating budget' })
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
    const budget = await budgetsService.updateBudget(req.params.id, req.body)
    if (budget) {
      res.status(200).json(budget)
    } else {
      res.status(404).json({ error: 'Budget not found' })
    }
  } catch (error) {
    res.status(500).json({ error: 'Error updating budget' })
  }
}

const deleteBudget = async (req, res) => {
  try {
    const count = await budgetsService.deleteBudget(req.params.id)
    if (count > 0) {
      res.status(200).json({ message: 'Budget deleted' })
    } else {
      res.status(404).json({ error: 'Budget not found' })
    }
  } catch (error) {
    res.status(500).json({ error: 'Error deleting budget' })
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
