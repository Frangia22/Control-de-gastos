const { User, Rol } = require('../models')
const { Op } = require('sequelize')
const { getPagination, PaginateData } = require('../helpers/pagination')
const getUsers = async (req, res) => {
  try {
    const { page, size, search } = req.query
    const { limit, offset } = await getPagination(page, size)
    const condition = search ? { [Op.or]: [{ nombre: { [Op.substring]: `${search}` } }, { email: { [Op.like]: `%${search}%` } }] } : null
    const users = await User.findAndCountAll(
      {
        attributes: ['id', 'nombre', 'apellido', 'email', 'activo'],
        include: [
          {
            model: Rol,
            attributes: ['nombreRol']
          }
        ],
        where: condition,
        limit,
        offset,
        raw: true
      })
    return PaginateData(users, page, limit)
  } catch (err) {
    throw new Error(err)
  }
}
const createUser = () => {

}
const updateUser = () => {

}
const deleteUser = () => {

}
module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser
}
