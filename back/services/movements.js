const { Op } = require('sequelize')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Movement, User, WayToPay, MovementType } = require('../models')
const getAllMovements = async (req, res) => {
  try {
    const { page, size, search } = req.query
    const { limit, offset } = await getPagination(page, size)
    const condition = search ? { [Op.or]: [{ nombre: { [Op.substring]: `${search}` } }, { email: { [Op.like]: `%${search}%` } }] } : null
    const movements = await Movement.findAndCountAll(
      {
        attributes: ['id', 'date', 'detail', 'amount', 'status', 'reference'],
        include: [
          {
            model: User,
            attributes: ['id', 'username']
          },
          {
            model: MovementType,
            attributes: ['id', 'name']
          },
          {
            model: WayToPay,
            attributes: ['id', 'name']
          }
        ],
        where: condition,
        limit,
        offset,
        raw: true
      }
    )
    return PaginateData(movements, page, limit)
  } catch (error) {
    throw new Error(error)
  }
}
const getOneMovement = async (id) => {
  try {
    const movement = await Movement.findByPk(id, {
      attributes: ['id', 'date', 'detail', 'amount', 'status'],
      include: [
        {
          model: User,
          attributes: ['id', 'username']
        },
        {
          model: WayToPay,
          attributes: ['id', 'name']
        }
      ]
    })
    return movement
  } catch (error) {
    throw new Error(error)
  }
}
const createMovement = async (movementData) => {
  try {
    const movement = await Movement.create({
      date: movementData.date,
      detail: movementData.detail,
      amount: movementData.amount,
      idUser: movementData.idUser,
      idMovementType: movementData.idMovementType,
      idWayToPay: movementData.idWayToPay,
      reference: movementData.reference,
      notes: movementData.notes,
      status: movementData.status
    })
    return movement
  } catch (error) {
    throw new Error(error)
  }
}
const updatedMovement = async (id, bodyData) => {
  try {
    const findMovementExist = await Movement.findByPk(id)
    if (findMovementExist != null) {
      const movementUpdated = await Movement.update(bodyData, {
        where: {
          id
        }
      })
      return movementUpdated
    }
    return false
  } catch (error) {
    throw new Error(error)
  }
}
const deleteMovement = async (req, res) => {
  try {
    const ids = req.split(',')
    const deleteCount = await Movement.destroy({
      where: {
        id: ids
      }
    })
    return deleteCount
  } catch (error) {
    throw new Error(error)
  }
}
module.exports = {
  getAllMovements,
  getOneMovement,
  createMovement,
  updatedMovement,
  deleteMovement
}
