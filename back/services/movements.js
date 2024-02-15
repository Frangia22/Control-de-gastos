const { Op } = require('sequelize')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Movement, User } = require('../models')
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
module.exports = {
  getAllMovements
}
