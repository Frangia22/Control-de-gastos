const { Movement, Category, WayToPay } = require('../models')

async function findOwnMovement (idUser, movementId) {
  const id = Number(movementId)
  if (!Number.isInteger(id) || id <= 0) return null

  return Movement.findOne({
    where: { id, idUser },
    include: [
      { model: Category, attributes: ['id', 'name', 'type'] },
      { model: WayToPay, attributes: ['id', 'name'] }
    ]
  })
}

module.exports = {
  findOwnMovement
}
