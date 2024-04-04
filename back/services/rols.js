const { Rol } = require('../models')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Op } = require('sequelize')
const getRols = async (req, res) => {
  try {
    const { page, size, search } = req.query
    const { limit, offset } = await getPagination(page, size)
    const condition = search ? { [Op.eq]: [{ rolName: { [Op.substring]: `${search}` } }] } : null
    const rols = await Rol.findAndCountAll({
      attributes: ['id', 'rolName', 'status'],
      where: condition,
      limit,
      offset
    })
    return PaginateData(rols, page, limit)
  } catch (error) {
    console.error(error)
    throw new Error(error)
  }
}
const createRole = async () => {

}
const updateRole = async () => {

}
const deleteRole = async () => {

}
module.exports = {
  getRols,
  createRole,
  updateRole,
  deleteRole
}
