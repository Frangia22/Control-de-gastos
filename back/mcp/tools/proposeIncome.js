const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { resolveCurrencyCode } = require('../../helpers/currencyValidation')
const { validatePositiveAmount } = require('../../helpers/savingsValidation')
const { resolveCategory, resolveWayToPay } = require('../../services/mcpEntityResolver')
const { createProposal } = require('../../services/mcpPendingOperations')
const { buildErrorResponse, getMcpMessage } = require('../../helpers/mcpMessages')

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
  const detail = params.detail || null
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
