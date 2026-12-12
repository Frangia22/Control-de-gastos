const { hasPermission, roleHasPermission } = require('./tokengenator')

function allowSelfOrPermission (permissionName) {
  const gate = hasPermission(permissionName)
  return async function allowSelfOrPermission (req, res, next) {
    if (req.user && String(req.params.id) === String(req.user.idUser)) {
      return next()
    }
    return gate(req, res, next)
  }
}

async function stripPrivilegedUserFields (req, res, next) {
  let canUpdateUsers = false
  try {
    canUpdateUsers = Boolean(req.user && req.user.rol) &&
      await roleHasPermission(req.user.rol, 'updateUser')
  } catch (error) {
    // Cannot confirm the permission: keep the safe default and strip the fields.
  }
  if (!canUpdateUsers && req.body && typeof req.body === 'object') {
    const body = { ...req.body }
    delete body.idRol
    delete body.status
    req.body = body
  }
  next()
}

module.exports = { allowSelfOrPermission, stripPrivilegedUserFields }
