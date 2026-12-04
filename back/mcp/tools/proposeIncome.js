const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { resolveCurrencyCode } = require('../../helpers/currencyValidation')
const { validatePositiveAmount } = require('../../helpers/savingsValidation')
const { resolveCategory, resolveWayToPay } = require('../../services/mcpEntityResolver')
const { createProposal } = require('../../services/mcpPendingOperations')
const { buildErrorResponse } = require('../../helpers/mcpMessages')
const { validateMovementData } = require('../../helpers/validations')

function formatCurrencySummary (amount, currencyCode) {
  return `$${Number(amount).toLocaleString('es-AR')} ${currencyCode}`
}

async function buildMovementProposal (req, params, operationType) {
  const idUser = getAuthenticatedUserId(req)

  if (!params.categoryName) {
    return buildErrorResponse('CATEGORY_REQUIRED')
  }
  if (!params.wayToPayName) {
    return buildErrorResponse('WAY_TO_PAY_REQUIRED')
  }

  let amount
  try {
    amount = validatePositiveAmount(params.amount)
  } catch {
    return buildErrorResponse('INVALID_AMOUNT')
  }

  let currencyCode
  try {
    currencyCode = resolveCurrencyCode(params.currencyCode)
  } catch {
    return buildErrorResponse('INVALID_CURRENCY')
  }

  const categoryType = operationType === 'income' ? 'income' : 'expense'
  const category = await resolveCategory(params.categoryName, categoryType)
  if (category.error) return category.error

  const wayToPay = await resolveWayToPay(params.wayToPayName)
  if (wayToPay.error) return wayToPay.error

  const date = params.date ? new Date(params.date) : new Date()
  if (Number.isNaN(date.getTime())) {
    return { error: 'INVALID_MOVEMENT', message: 'La fecha no es válida.' }
  }

  const typedDetail = typeof params.detail === 'string' ? params.detail.trim() : ''
  const detail = typedDetail.length >= 3 ? typedDetail : category.name
  const movementErrors = await validateMovementData({
    amount: String(amount),
    detail,
    date: date.toISOString(),
    idWayToPay: wayToPay.id
  })
  if (Object.keys(movementErrors).length > 0) {
    return {
      error: 'INVALID_MOVEMENT',
      message: Object.values(movementErrors)[0]
    }
  }

  const label = operationType === 'income' ? 'Ingreso' : 'Egreso'
  const summaryEs = `${label} de ${formatCurrencySummary(amount, currencyCode)} en ${category.name} (${wayToPay.name}).${detail ? ` Detalle: ${detail}.` : ''}`

  const payload = {
    amount,
    currencyCode,
    idCategory: category.id,
    categoryName: category.name,
    idWayToPay: wayToPay.id,
    wayToPayName: wayToPay.name,
    date: date.toISOString(),
    detail,
    idUser
  }

  return createProposal({
    idUser,
    operationType,
    payload,
    summaryEs
  })
}

async function proposeIncome (req, params) {
  return buildMovementProposal(req, params, 'income')
}

async function proposeExpense (req, params) {
  return buildMovementProposal(req, params, 'expense')
}

module.exports = {
  proposeIncome,
  proposeExpense
}
