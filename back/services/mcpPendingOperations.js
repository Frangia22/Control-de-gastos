const { Op } = require('sequelize')
const { McpPendingOperation } = require('../models')
const { getMcpMessage } = require('../helpers/mcpMessages')
const { parseStoredJson } = require('../helpers/parseStoredJson')

const PENDING_TTL_MS = 15 * 60 * 1000

function createHttpError (message, statusCode = 400, code = 'INVALID_REQUEST') {
  const error = new Error(message)
  error.statusCode = statusCode
  error.code = code
  return error
}

async function cancelPreviousPending (idUser, transaction) {
  await McpPendingOperation.update(
    { status: 'cancelled' },
    {
      where: { idUser, status: 'pending' },
      transaction
    }
  )
}

async function createProposal ({ idUser, operationType, payload, summaryEs }) {
  const expiresAt = new Date(Date.now() + PENDING_TTL_MS)
  const { sequelize } = McpPendingOperation

  return sequelize.transaction(async (transaction) => {
    await cancelPreviousPending(idUser, transaction)
    const pending = await McpPendingOperation.create({
      idUser,
      operationType,
      status: 'pending',
      payload,
      summaryEs,
      expiresAt
    }, { transaction })

    return {
      pendingOperationId: pending.id,
      summary: summaryEs,
      expiresAt: pending.expiresAt.toISOString(),
      message: getMcpMessage('PROPOSE_CONFIRM_HINT')
    }
  })
}

async function getPendingOperation (pendingOperationId, idUser) {
  const pending = await McpPendingOperation.findOne({
    where: { id: pendingOperationId, idUser }
  })
  if (!pending) {
    throw createHttpError(getMcpMessage('OPERATION_NOT_FOUND'), 404, 'OPERATION_NOT_FOUND')
  }
  return pending
}

async function markExpiredIfNeeded (pending) {
  if (pending.status === 'pending' && pending.expiresAt <= new Date()) {
    await pending.update({ status: 'expired' })
    return pending.reload()
  }
  return pending
}

async function confirmWrite ({ pendingOperationId, idUser, persistFn }) {
  let pending = await getPendingOperation(pendingOperationId, idUser)
  pending = await markExpiredIfNeeded(pending)

  if (pending.status === 'confirmed') {
    const storedRef = parseStoredJson(pending.resultRef)
    const resultRef = storedRef.ok ? storedRef.value : null
    return {
      status: 'already_confirmed',
      message: getMcpMessage('OPERATION_ALREADY_CONFIRMED'),
      entity: resultRef?.entity,
      id: resultRef?.id
    }
  }

  if (pending.status !== 'pending') {
    if (pending.status === 'expired') {
      throw createHttpError(getMcpMessage('OPERATION_EXPIRED'), 410, 'OPERATION_EXPIRED')
    }
    if (pending.status === 'cancelled') {
      throw createHttpError(getMcpMessage('PENDING_INVALIDATED'), 409, 'PENDING_INVALIDATED')
    }
    throw createHttpError(getMcpMessage('OPERATION_NOT_FOUND'), 404, 'OPERATION_NOT_FOUND')
  }

  if (pending.expiresAt <= new Date()) {
    await pending.update({ status: 'expired' })
    throw createHttpError(getMcpMessage('OPERATION_EXPIRED'), 410, 'OPERATION_EXPIRED')
  }

  const storedPayload = parseStoredJson(pending.payload)
  if (!storedPayload.ok) {
    throw createHttpError(getMcpMessage('PAYLOAD_UNREADABLE'), 422, 'PAYLOAD_UNREADABLE')
  }

  const resultRef = await persistFn(storedPayload.value, pending.operationType)
  await pending.update({
    status: 'confirmed',
    confirmedAt: new Date(),
    resultRef
  })

  return {
    status: 'confirmed',
    message: resultRef.message,
    entity: resultRef.entity,
    id: resultRef.id,
    sourceChannel: 'mcp'
  }
}

module.exports = {
  PENDING_TTL_MS,
  createProposal,
  confirmWrite,
  getPendingOperation,
  markExpiredIfNeeded,
  cancelPreviousPending
}
