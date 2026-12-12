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

async function getPendingOperation (pendingOperationId, idUser, options = {}) {
  const pending = await McpPendingOperation.findOne({
    where: { id: pendingOperationId, idUser },
    ...options
  })
  if (!pending) {
    throw createHttpError(getMcpMessage('OPERATION_NOT_FOUND'), 404, 'OPERATION_NOT_FOUND')
  }
  return pending
}

async function markExpiredIfNeeded (pending, options = {}) {
  if (pending.status === 'pending' && pending.expiresAt <= new Date()) {
    await pending.update({ status: 'expired' }, options)
    return pending.reload(options)
  }
  return pending
}

// The operation is read with a row lock and marked confirmed in the same
// transaction that decides whether to save it. Two confirmations of one operation
// (a double tap, a retry of the assistant) queue up on the lock: the second one
// finds it already confirmed instead of saving the movement again. If saving
// fails the transaction rolls back and the operation stays pending, so it can be
// retried. An expired operation is recorded as expired and answered after the
// commit, because throwing inside the transaction would undo that record.
async function confirmWrite ({ pendingOperationId, idUser, persistFn }) {
  let failure = null

  const result = await McpPendingOperation.sequelize.transaction(async (transaction) => {
    const writeOptions = { transaction }
    const readOptions = transaction.LOCK ? { transaction, lock: transaction.LOCK.UPDATE } : writeOptions

    let pending = await getPendingOperation(pendingOperationId, idUser, readOptions)
    pending = await markExpiredIfNeeded(pending, writeOptions)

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
        failure = createHttpError(getMcpMessage('OPERATION_EXPIRED'), 410, 'OPERATION_EXPIRED')
        return null
      }
      if (pending.status === 'cancelled') {
        throw createHttpError(getMcpMessage('PENDING_INVALIDATED'), 409, 'PENDING_INVALIDATED')
      }
      throw createHttpError(getMcpMessage('OPERATION_NOT_FOUND'), 404, 'OPERATION_NOT_FOUND')
    }

    if (pending.expiresAt <= new Date()) {
      await pending.update({ status: 'expired' }, writeOptions)
      failure = createHttpError(getMcpMessage('OPERATION_EXPIRED'), 410, 'OPERATION_EXPIRED')
      return null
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
    }, writeOptions)

    return {
      status: 'confirmed',
      message: resultRef.message,
      entity: resultRef.entity,
      id: resultRef.id,
      sourceChannel: 'mcp'
    }
  })

  if (failure) throw failure
  return result
}

module.exports = {
  PENDING_TTL_MS,
  createProposal,
  confirmWrite,
  getPendingOperation,
  markExpiredIfNeeded,
  cancelPreviousPending
}
