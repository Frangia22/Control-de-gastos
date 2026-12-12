const { Rol, Permission, PermissionRol, User } = require('../models')
const { httpError } = require('../helpers/httpError')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Op } = require('sequelize')
const getRols = async () => {
  try {
    const rols = await Rol.findAll({
      attributes: ['id', 'rolName']
    })
    return rols
  } catch (error) {
    throw new Error(error)
  }
}
const getPermisisons = async () => {
  try {
    const permisions = await Permission.findAll({
      attributes: ['id', 'name']
    })
    return permisions
  } catch (error) {
    throw new Error(error)
  }
}
const getRolsAndPermissions = async (req, res) => {
  try {
    const { page, size, search } = req.query
    const { limit, offset } = await getPagination(page, size)
    const condition = search ? { [Op.eq]: [{ rolName: { [Op.substring]: `${search}` } }] } : null
    const rols = await Rol.findAndCountAll({
      attributes: ['id', 'rolName', 'status'],
      include: [
        {
          model: Permission,
          as: 'Permissions',
          attributes: ['name'],
          through: {
            attributes: []
          },
          raw: true
        }
      ],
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
const getOneRole = async (id) => {
  try {
    const role = await Rol.findByPk(id, {
      attributes: ['id', 'rolName', 'status']
    })
    return role
  } catch (error) {
    throw new Error(error)
  }
}
const createRole = async (roleData) => {
  try {
    const findRoleExists = await Rol.findAll({
      attributes: ['id', 'rolName', 'status'],
      where: {
        rolName: roleData.rolName
      }
    })
    if (findRoleExists.length > 0) return false
    const role = await Rol.create({
      rolName: roleData.rolName,
      status: roleData.status
    })
    return role
  } catch (error) {
    console.error(error)
    throw new Error(error)
  }
}
const assignPermission = async (permissionData) => {
  try {
    const findRoleExists = await Rol.findOne({
      attributes: ['id', 'rolName'],
      where: {
        id: permissionData.idRol
      }
    })
    if (!findRoleExists) return false
    const findPermissionExists = await Permission.findOne({
      attributes: ['id', 'name'],
      where: {
        id: permissionData.idPermission
      }
    })
    if (!findPermissionExists) return false
    const findPermissionAndRolExisting = await PermissionRol.findOne({
      where: {
        [Op.and]: [
          { idRol: { [Op.eq]: `${permissionData.idRol}` } }, { idPermission: { [Op.eq]: `${permissionData.idPermission}` } }
        ]
      }
    })
    if (findPermissionAndRolExisting) return false
    const assignRoleAndPermission = await PermissionRol.create({
      idRol: permissionData.idRol,
      idPermission: permissionData.idPermission
    })
    return assignRoleAndPermission
  } catch (error) {
    throw new Error(error)
  }
}
const updateRole = async (id, roleData) => {
  try {
    const findRoleExists = await Rol.findByPk(id, {
      attributes: ['id', 'rolName', 'status']
    })
    if (findRoleExists.length > 0) return false
    const roleUpdate = await Rol.update(roleData, {
      where: {
        id
      }
    })
    return roleUpdate
  } catch (error) {
    throw new Error(error)
  }
}
const deleteRole = async (idsParam) => {
  const ids = String(idsParam).split(',')
  const assigned = await User.count({ where: { idRol: ids } })
  if (assigned > 0) {
    throw httpError('No se puede eliminar un rol que todavía tiene usuarios', 409)
  }
  try {
    const deleteCount = await Rol.destroy({
      where: {
        id: ids
      }
    })
    return deleteCount
  } catch (error) {
    if (error.statusCode) throw error
    throw new Error(error)
  }
}
const deletePermission = async (req, res) => {
  const { idRol, idPermission } = req
  try {
    const findRoleExists = await Rol.findOne({
      attributes: ['id', 'rolName'],
      where: {
        id: idRol
      }
    })
    if (!findRoleExists) return false
    const findPermissionExists = await Permission.findOne({
      attributes: ['id', 'name'],
      where: {
        id: idPermission
      }
    })
    if (!findPermissionExists) return false
    const findPermissionAndRolExisting = await PermissionRol.findOne({
      where: {
        [Op.and]: [
          { idRol: { [Op.eq]: `${idRol}` } }, { idPermission: { [Op.eq]: `${idPermission}` } }
        ]
      }
    })
    if (!findPermissionAndRolExisting) return false
    if (findRoleExists.rolName === 'Admin') {
      const adminCount = await User.count({ where: { idRol: findRoleExists.id } })
      if (adminCount === 1) {
        throw httpError('No se puede quitar permisos del último administrador', 409)
      }
    }
    const deletedRoleAndPermission = await PermissionRol.destroy({
      where: {
        [Op.and]: [
          { idRol: { [Op.eq]: `${idRol}` } }, { idPermission: { [Op.eq]: `${idPermission}` } }
        ]
      }
    })
    return deletedRoleAndPermission
  } catch (error) {
    if (error.statusCode) throw error
    throw new Error(error)
  }
}
module.exports = {
  getRols,
  getPermisisons,
  getRolsAndPermissions,
  getOneRole,
  createRole,
  assignPermission,
  updateRole,
  deleteRole,
  deletePermission
}
