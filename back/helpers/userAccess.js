const { hasPermission } = require('./tokengenator')

function allowSelfOrPermission (permissionName) {
  const gate = hasPermission(permissionName)
  return async function allowSelfOrPermission (req, res, next) {
    if (req.user && String(req.params.id) === String(req.user.idUser)) {
      return next()
    }
    return gate(req, res, next)
  }
}

function stripPrivilegedUserFields (req, res, next) {
  const permissions = req.user && Array.isArray(req.user.permissions) ? req.user.permissions : []
  if (!permissions.includes('updateUser') && req.body && typeof req.body === 'object') {
    const body = { ...req.body }
    delete body.idRol
    delete body.status
    req.body = body
  }
  next()
}

module.exports = { allowSelfOrPermission, stripPrivilegedUserFields }
