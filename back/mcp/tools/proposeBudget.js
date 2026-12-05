const { Budget, Category } = require('../../models')
const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { validatePositiveAmount } = require('../../helpers/savingsValidation')
const { buildErrorResponse } = require('../../helpers/mcpMessages')
const { createProposal } = require('../../services/mcpPendingOperations')

function formatAmount (amount) {
  return `$${Number(amount).toLocaleString('es-AR')}`
}

async function resolveExpenseCategory (categoryName) {
  const trimmed = String(categoryName || '').trim()
  if (!trimmed) return { error: buildErrorResponse('CATEGORY_REQUIRED') }

  const categories = await Category.findAll({ attributes: ['id', 'name', 'type'], raw: true })
  const matches = categories.filter((category) => category.name.toLowerCase() === trimmed.toLowerCase())
  if (matches.length === 0) {
    return { error: buildErrorResponse('CATEGORY_NOT_FOUND', { messageArgs: [trimmed] }) }
  }
  const expenses = matches.filter((category) => category.type === 'expense')
  if (expenses.length === 0) {
    return { error: { error: 'INVALID_CATEGORY', message: 'Los presupuestos son solo para categorías de egreso.' } }
  }
  if (expenses.length > 1) {
    return { error: buildErrorResponse('CATEGORY_AMBIGUOUS', { messageArgs: [trimmed] }) }
  }
  return expenses[0]
}

async function proposeBudget (req, params) {
  const idUser = getAuthenticatedUserId(req)
  let amount
  try {
    amount = validatePositiveAmount(params.amount)
  } catch {
    return buildErrorResponse('INVALID_AMOUNT')
  }

  const category = await resolveExpenseCategory(params.categoryName)
  if (category.error) return category.error

  const rows = await Budget.findAll({
    where: { idUser, idCategory: category.id },
    order: [['id', 'ASC']]
  })
  const existing = [...rows].sort((left, right) => left.id - right.id)[0] || null
  const summaryEs = existing
    ? `Cambiar el presupuesto de ${category.name}: ${formatAmount(existing.amount)} → ${formatAmount(amount)} ARS.`
    : `Crear presupuesto de ${formatAmount(amount)} ARS para ${category.name}.`

  return createProposal({
    idUser,
    operationType: 'budget_upsert',
    payload: {
      idUser,
      idCategory: category.id,
      categoryName: category.name,
      amount,
      existingBudgetId: existing ? existing.id : null
    },
    summaryEs
  })
}

module.exports = {
  proposeBudget
}
