const { Category } = require('../../models')
const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { resolveCurrencyCode } = require('../../helpers/currencyValidation')
const { validateMovementData } = require('../../helpers/validations')
const { buildErrorResponse, getMcpMessage } = require('../../helpers/mcpMessages')
const { resolveWayToPay } = require('../../services/mcpEntityResolver')
const { createProposal } = require('../../services/mcpPendingOperations')
const { findOwnMovement } = require('../../services/mcpMovementLookup')
const { paymentStatusOf } = require('../../helpers/movementStatus')

const CHANGE_FIELDS = [
  'amount',
  'currencyCode',
  'categoryName',
  'wayToPayName',
  'date',
  'detail',
  'status',
  'reference',
  'notes'
]

function formatAmount (amount) {
  return `$${Number(amount).toLocaleString('es-AR')}`
}

function formatUtcDate (value) {
  const date = value instanceof Date ? value : new Date(value)
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getUTCFullYear()}`
}

function movementKind (movement) {
  return movement.idMovementType === 1 ? 'ingreso' : 'egreso'
}

function movementIdentity (movement) {
  const categoryName = movement.Category?.name || 'Sin categoría'
  return `el ${movementKind(movement)} «${movement.detail}» (${categoryName}, ${formatAmount(movement.amount)} ${movement.currencyCode}, ${formatUtcDate(movement.date)})`
}

function movementTypeName (movement) {
  return movement.idMovementType === 1 ? 'income' : 'expense'
}

function noChanges () {
  return { error: 'INVALID_MOVEMENT', message: getMcpMessage('NO_CHANGES') }
}

function notFound () {
  return { error: 'MOVEMENT_NOT_FOUND', message: getMcpMessage('MOVEMENT_NOT_FOUND') }
}

async function resolveMovementCategory (categoryName, movementType) {
  const trimmed = String(categoryName || '').trim()
  if (!trimmed) return { error: buildErrorResponse('CATEGORY_REQUIRED') }

  const categories = await Category.findAll({ attributes: ['id', 'name', 'type'], raw: true })
  const matches = categories.filter((category) => category.name.toLowerCase() === trimmed.toLowerCase())
  if (matches.length === 0) {
    return { error: buildErrorResponse('CATEGORY_NOT_FOUND', { messageArgs: [trimmed] }) }
  }

  const typed = matches.filter((category) => category.type === movementType)
  if (typed.length > 1) {
    return { error: buildErrorResponse('CATEGORY_AMBIGUOUS', { messageArgs: [trimmed] }) }
  }
  if (typed.length === 1) return { id: typed[0].id, name: typed[0].name }

  return {
    error: {
      error: 'INVALID_MOVEMENT',
      message: 'La categoría no corresponde al tipo del movimiento.'
    }
  }
}

function readOptionalText (value) {
  if (value == null) return null
  const trimmed = String(value).trim()
  return trimmed || null
}

async function proposeMovementUpdate (req, params) {
  const idUser = getAuthenticatedUserId(req)
  if (!CHANGE_FIELDS.some((field) => params[field] !== undefined)) return noChanges()

  const movement = await findOwnMovement(idUser, params.movementId)
  if (!movement) return notFound()

  const changes = {}
  const parts = []

  if (params.amount !== undefined && Number(params.amount) !== Number(movement.amount)) {
    changes.amount = Number(params.amount)
    parts.push(`monto ${formatAmount(movement.amount)} → ${formatAmount(params.amount)}`)
  }

  if (params.currencyCode !== undefined) {
    let currencyCode
    try {
      currencyCode = resolveCurrencyCode(params.currencyCode)
    } catch {
      return buildErrorResponse('INVALID_CURRENCY')
    }
    if (currencyCode !== movement.currencyCode) {
      changes.currencyCode = currencyCode
      parts.push(`moneda ${movement.currencyCode} → ${currencyCode}`)
    }
  }

  if (params.categoryName !== undefined) {
    const category = await resolveMovementCategory(params.categoryName, movementTypeName(movement))
    if (category.error) return category.error
    if (category.id !== movement.idCategory) {
      changes.idCategory = category.id
      parts.push(`categoría «${movement.Category?.name || 'Sin categoría'}» → «${category.name}»`)
    }
  }

  if (params.wayToPayName !== undefined) {
    const wayToPay = await resolveWayToPay(params.wayToPayName)
    if (wayToPay.error) return wayToPay.error
    if (wayToPay.id !== movement.idWayToPay) {
      changes.idWayToPay = wayToPay.id
      parts.push(`medio de pago «${movement.WayToPay?.name || 'sin medio'}» → «${wayToPay.name}»`)
    }
  }

  if (params.date !== undefined) {
    const date = new Date(params.date)
    if (Number.isNaN(date.getTime())) {
      return { error: 'INVALID_MOVEMENT', message: 'La fecha no es válida.' }
    }
    if (date.getTime() !== new Date(movement.date).getTime()) {
      changes.date = date.toISOString()
      parts.push(`fecha ${formatUtcDate(movement.date)} → ${formatUtcDate(date)}`)
    }
  }

  if (params.detail !== undefined) {
    const detail = String(params.detail).trim()
    if (detail !== movement.detail) {
      changes.detail = detail
      parts.push(`detalle «${movement.detail}» → «${detail}»`)
    }
  }

  if (params.status !== undefined) {
    if (typeof params.status !== 'boolean') {
      return { error: 'INVALID_MOVEMENT', message: 'El estado tiene que ser verdadero o falso.' }
    }
    const currentStatus = paymentStatusOf(movement.status)
    if (params.status !== currentStatus) {
      changes.status = params.status
      const label = (value) => {
        if (value === null) return 'sin estado'
        return value ? 'pagado' : 'pendiente de pago'
      }
      parts.push(`estado ${label(currentStatus)} → ${label(params.status)}`)
    }
  }

  if (params.reference !== undefined) {
    const reference = readOptionalText(params.reference)
    if (reference !== (movement.reference || null)) {
      changes.reference = reference
      parts.push(`referencia «${movement.reference || ''}» → «${reference || ''}»`)
    }
  }

  if (params.notes !== undefined) {
    const notes = readOptionalText(params.notes)
    if (notes !== (movement.notes || null)) {
      changes.notes = notes
      parts.push(`notas «${movement.notes || ''}» → «${notes || ''}»`)
    }
  }

  if (Object.keys(changes).length === 0) return noChanges()

  const mergedReference = Object.prototype.hasOwnProperty.call(changes, 'reference')
    ? changes.reference
    : (movement.reference || null)
  const mergedNotes = Object.prototype.hasOwnProperty.call(changes, 'notes')
    ? changes.notes
    : (movement.notes || null)
  const movementErrors = await validateMovementData({
    amount: String(changes.amount ?? movement.amount),
    detail: changes.detail ?? movement.detail,
    date: changes.date ?? new Date(movement.date).toISOString(),
    idWayToPay: changes.idWayToPay ?? movement.idWayToPay,
    reference: mergedReference,
    notes: mergedNotes
  })
  if (Object.keys(movementErrors).length > 0) {
    return { error: 'INVALID_MOVEMENT', message: Object.values(movementErrors)[0] }
  }

  const summaryEs = `Corregir ${movementIdentity(movement)}: ${parts.join('; ')}.`

  return createProposal({
    idUser,
    operationType: 'movement_update',
    payload: { idUser, movementId: movement.id, changes },
    summaryEs
  })
}

async function proposeMovementStatus (req, params) {
  const idUser = getAuthenticatedUserId(req)
  if (typeof params.status !== 'boolean') {
    return { error: 'INVALID_MOVEMENT', message: 'El estado tiene que ser verdadero o falso.' }
  }

  const movement = await findOwnMovement(idUser, params.movementId)
  if (!movement) return notFound()
  if (paymentStatusOf(movement.status) === params.status) {
    return {
      error: 'NO_CHANGE',
      message: params.status
        ? 'Ese movimiento ya está marcado como pagado.'
        : 'Ese movimiento ya está marcado como pendiente de pago.'
    }
  }

  const verb = params.status ? 'pagado' : 'pendiente de pago'
  return createProposal({
    idUser,
    operationType: 'movement_update',
    payload: { idUser, movementId: movement.id, changes: { status: params.status } },
    summaryEs: `Marcar como ${verb} ${movementIdentity(movement)}.`
  })
}

module.exports = {
  proposeMovementUpdate,
  proposeMovementStatus,
  describeMovement: movementIdentity
}
