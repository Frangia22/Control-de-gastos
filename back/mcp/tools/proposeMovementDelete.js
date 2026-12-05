const { getAuthenticatedUserId } = require('../../helpers/tenant')
const { getMcpMessage } = require('../../helpers/mcpMessages')
const { createProposal } = require('../../services/mcpPendingOperations')
const { findOwnMovement } = require('../../services/mcpMovementLookup')
const { describeMovement } = require('./proposeMovementUpdate')

async function proposeMovementDelete (req, params) {
  const idUser = getAuthenticatedUserId(req)
  const movement = await findOwnMovement(idUser, params.movementId)
  if (!movement) {
    return { error: 'MOVEMENT_NOT_FOUND', message: getMcpMessage('MOVEMENT_NOT_FOUND') }
  }

  return createProposal({
    idUser,
    operationType: 'movement_delete',
    payload: { idUser, movementId: movement.id },
    summaryEs: `Borrar ${describeMovement(movement)}. Esta acción no se puede deshacer.`
  })
}

module.exports = {
  proposeMovementDelete
}
