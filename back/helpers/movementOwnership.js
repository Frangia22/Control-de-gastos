function belongsToUser (movement, userId) {
  if (!movement) return false
  const movementUserId = movement.idUser ?? movement.dataValues?.idUser
  return Number(movementUserId) === Number(userId)
}

function assertMovementOwnership (movement, userId) {
  if (!belongsToUser(movement, userId)) {
    const error = new Error('Forbidden')
    error.statusCode = 403
    throw error
  }
}

module.exports = {
  belongsToUser,
  assertMovementOwnership
}
