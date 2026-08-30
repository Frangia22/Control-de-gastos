const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { confirmWrite: confirmPending } = require('../../services/mcpPendingOperations')
const { persistPendingOperation } = require('../../services/mcpWriteExecutor')

async function confirmWrite (req, params) {
  const idUser = getAuthenticatedUserId(req)
  return confirmPending({
    pendingOperationId: params.pendingOperationId,
    idUser,
    persistFn: (payload, operationType) => persistPendingOperation(req, payload, operationType)
  })
}

module.exports = {
  confirmWrite
}
