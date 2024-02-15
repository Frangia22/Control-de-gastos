const { movementsService } = require('../services')
const getAllMovements = async (req, res) => {
  try {
    const movements = await movementsService.getAllMovements(req, res)
    movements.dataRow.length > 0
      ? res.status(201).json(movements)
      : res.status(200).json({ message: 'there are no movements' })
  } catch (error) {
    res.status(404).json({ error: 'Movements not found' })
  }
}
const getOneMovement = async (req, res) => {
  try {
    const movement = await movementsService.getOneMovement(req.params.id)
    res.status(200).json(movement)
    return movement
  } catch (error) {
    throw new Error(error)
  }
}
const createMovement = async (req, res) => {
  try {
    const movement = await movementsService.createMovement(req.body)
    if (movement) {
      res.status(200).json({ message: 'Movement created' })
    }
  } catch (error) {
    res.status(500).json({ error: 'Movement creation error' })
  }
}
module.exports = {
  getAllMovements,
  getOneMovement,
  createMovement
}
