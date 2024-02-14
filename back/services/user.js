const { User, Rol } = require('../models')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Op } = require('sequelize')
const getUsers = async (req, res) => {
  try {
    const { page, size, search } = req.query
    const { limit, offset } = await getPagination(page, size)
    const condition = search ? { [Op.or]: [{ nombre: { [Op.substring]: `${search}` } }, { email: { [Op.like]: `%${search}%` } }] } : null
    const users = await User.findAndCountAll(
      {
        attributes: ['id', 'firstname', 'lastname', 'email', 'status'],
        include: [
          {
            model: Rol,
            attributes: ['rolName']
          }
        ],
        where: condition,
        limit,
        offset,
        raw: true
      })
    return PaginateData(users, page, limit)
    /* const users = await User.findAll(
      {
        attributes: ['id', 'firstname', 'lastname'],
        include: [
          {
            model: Rol,
            attributes: ['rolName']
          }
        ],
        raw: true
      })
    console.log(users)
    return users */
  } catch (err) {
    console.error(err)
    throw new Error(err)
  }
}
module.exports = {
  getUsers
}
