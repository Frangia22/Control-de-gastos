require('dotenv').config()
const jwt = require('jsonwebtoken')
const { Permission, Rol, PermissionRol } = require('../models')
const logger = require('../utils/winstonLogger')

const generateToken = async (user) => {
  const { idUser, username, rol, permissions } = user
  return jwt.sign(
    {
      idUser,
      username,
      rol,
      permissions
    }, process.env.SESSION_SECRET,
    {
      expiresIn: process.env.EXPIRES_IN_TOKEN || '7d'
    })
}

const verifyToken = async (token) => {
  try {
    return jwt.verify(token, process.env.SESSION_SECRET)
  } catch (error) {
    return null
  }
}

const checkToken = async (req, res, next) => {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: 'No hay token' })
  }
  const token = req.headers.authorization.split(' ')[1]
  let payload
  try {
    payload = jwt.verify(token, process.env.SESSION_SECRET)
  } catch (error) {
    return res.status(401).json({ error: 'Token invalido' })
  }
  if (payload.aud === 'password-reset') {
    return res.status(401).json({ error: 'Token invalido' })
  }
  let user
  try {
    const { User } = require('../models')
    user = await User.findByPk(payload.idUser, {
      attributes: ['id', 'status'],
      include: [{ model: Rol, attributes: ['rolName'] }]
    })
  } catch (error) {
    // A database outage is not an invalid session: 401 would make clients drop it.
    // Keep the cause: a bug here must not look like an outage with no trace.
    logger.api.error(`checkToken could not read the account: ${error && error.message}`)
    return res.status(503).json({ error: 'Servicio no disponible' })
  }
  const active = user && (user.status === true || user.status === 1 || user.status === '1')
  if (!active) {
    return res.status(401).json({ error: 'Token invalido' })
  }
  // The token only proves who the user is. The role comes from the database on
  // every request, so a demotion applies immediately instead of when the token
  // expires. Token permissions are dropped so nothing can read a stale copy.
  const { permissions, ...claims } = payload
  req.user = { ...claims, rol: user.Rol ? user.Rol.rolName : undefined }
  next()
}
// Whether the role currently holds the permission. Throws if the database fails.
const roleHasPermission = async (rolName, permissionName) => {
  const [rol, permission] = await Promise.all([
    Rol.findOne({ attributes: ['id'], where: { rolName }, raw: true }),
    Permission.findOne({ attributes: ['id'], where: { name: permissionName }, raw: true })
  ])
  if (!rol || !permission) return false
  const allowed = await PermissionRol.findOne({
    attributes: ['idRol'],
    where: { idRol: rol.id, idPermission: permission.id },
    raw: true
  })
  return Boolean(allowed)
}

const hasPermission = (permissionName) => {
  return async function hasPermission (req, res, next) {
    const { user } = req
    if (!user || !user.rol) {
      return res.status(401).json({ message: 'Unauthorized' })
    }
    let allowed
    try {
      allowed = await roleHasPermission(user.rol, permissionName)
    } catch (error) {
      // Async middleware that throws leaves the request hanging in Express 4.
      return res.status(503).json({ message: 'Servicio no disponible' })
    }
    if (!allowed) {
      return res.status(403).json({ message: 'Forbidden' })
    }
    next()
  }
}
/*
const checkToken = async (req, res, next) => {
  const token = req.headers.authorization

  if (!token) {
    return res.status(401).json({ error: 'Acceso no autorizado' })
  }

  try {
    const decodedToken = jwt.verify(token, process.env.SESSION_SECRET)
    const user = await User.findByPk(decodedToken.id)

    if (!user) {
      return res.status(401).json({ error: 'Usuario no encontrado' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido' })
  }
}
*/
const decodeToken = async (token) => {
  return jwt.decode(token, null)
}

module.exports = { generateToken, verifyToken, checkToken, decodeToken, hasPermission, roleHasPermission }
