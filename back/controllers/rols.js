const { roleService } = require('../services')
const { sendServiceError } = require('../helpers/httpError')

const getRols = async (req, res) => {
  try {
    const rols = await roleService.getRols(req, res)
    res.json(rols)
  } catch (error) {
    res.status(500).json({ error: 'No se pudieron obtener los roles' })
  }
}
const getPermisisons = async (req, res) => {
  try {
    const permisions = await roleService.getPermisisons(req, res)
    res.json(permisions)
  } catch (error) {
    res.status(500).json({ error: 'No se pudieron obtener los permisos' })
  }
}
const getRolsAndPermissions = async (req, res) => {
  try {
    const rols = await roleService.getRolsAndPermissions(req, res)
    res.json(rols)
  } catch (error) {
    res.status(500).json({ error: 'No se pudieron obtener los roles' })
  }
}
const getOneRole = async (req, res) => {
  try {
    const role = await roleService.getOneRole(req.params.id)
    res.json(role)
  } catch (error) {
    res.status(500).json({ error: 'No se pudo obtener el rol' })
  }
}
const createRole = async (req, res) => {
  try {
    const role = await roleService.createRole(req.body)
    role
      ? res.status(201).json({ message: 'Role created successfully' })
      : res.status(400).json({ error: 'Role already exists' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Role not created' })
  }
}
const assignPermission = async (req, res) => {
  try {
    const assignPermission = await roleService.assignPermission(req.body)
    assignPermission
      ? res.status(201).json({ message: 'Permission assigned successfully' })
      : res.status(400).json({ error: 'Permission already assigned' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Permission not assigned' })
  }
}
const updateRole = async (req, res) => {
  try {
    const roleUpdated = await roleService.updateRole(req.params.id, req.body)
    roleUpdated
      ? res.status(200).json({ message: 'Role updated successfully' })
      : res.status(400).json({ error: 'Role update not found' })
  } catch (error) {
    res.status(500).json({ error: 'Role not updated' })
  }
}
const deleteRole = async (req, res) => {
  try {
    const deleteCount = await roleService.deleteRole(req.params.id)
    deleteCount > 0
      ? res.status(200).json({ message: 'Role/s deleted', count: deleteCount })
      : res.status(404).json({ error: 'Role/s deleted not found' })
  } catch (error) {
    sendServiceError(res, error, 'Role/s not deleted')
  }
}
const deletePermission = async (req, res) => {
  try {
    const deletedPermission = await roleService.deletePermission(req.params)
    deletedPermission
      ? res.status(201).json({ message: 'Permission deleted successfully' })
      : res.status(400).json({ error: 'Permission already deleted' })
  } catch (error) {
    sendServiceError(res, error, 'Permission not deleted')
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
