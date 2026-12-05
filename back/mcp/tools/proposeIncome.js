const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { resolveCurrencyCode } = require('../../helpers/currencyValidation')
const { validatePositiveAmount } = require('../../helpers/savingsValidation')
const { resolveCategory, resolveWayToPay } = require('../../services/mcpEntityResolver')
const { createProposal } = require('../../services/mcpPendingOperations')
const { buildErrorResponse } = require('../../helpers/mcpMessages')
const { validateMovementData } = require('../../helpers/validations')

function normalizeOptionalText (value, label) {
  if (value == null) return { value: null }
  if (typeof value !== 'string') {
    return {
      error: {
        error: 'INVALID_MOVEMENT',
        message: `${label} tiene que ser texto.`
      }
    }
  }
  const trimmed = value.trim()
  return { value: trimmed ? trimmed : null }
}

function formatCurrencySummary (amount, currencyCode) {
  return `$${Number(amount).toLocaleString('es-AR')} ${currencyCode}`
}

async function buildMovementProposal (req, params, operationType) {
  const idUser = getAuthenticatedUserId(req)

  if (params.status !== undefined && typeof params.status !== 'boolean') {
    return {
      error: 'INVALID_MOVEMENT',
      message: 'El estado tiene que ser verdadero o falso.'
    }
  }
  const status = params.status ?? true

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
  const referenceText = normalizeOptionalText(params.reference, 'La referencia')
  if (referenceText.error) return referenceText.error
  const notesText = normalizeOptionalText(params.notes, 'Las notas')
  if (notesText.error) return notesText.error

  const movementErrors = await validateMovementData({
    amount: String(amount),
    detail,
    date: date.toISOString(),
    idWayToPay: wayToPay.id,
    reference: referenceText.value,
    notes: notesText.value
  })
  if (Object.keys(movementErrors).length > 0) {
    return {
      error: 'INVALID_MOVEMENT',
      message: Object.values(movementErrors)[0]
    }
  }

  const label = operationType === 'income' ? 'Ingreso' : 'Egreso'
  const pendingNote = status === false ? ' Queda pendiente de pago.' : ''
  const summaryEs = `${label} de ${formatCurrencySummary(amount, currencyCode)} en ${category.name} (${wayToPay.name}).${detail ? ` Detalle: ${detail}.` : ''}${pendingNote}`

  const payload = {
    amount,
    currencyCode,
    idCategory: category.id,
    categoryName: category.name,
    idWayToPay: wayToPay.id,
    wayToPayName: wayToPay.name,
    date: date.toISOString(),
    detail,
    idUser,
    status,
    reference: referenceText.value,
    notes: notesText.value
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
