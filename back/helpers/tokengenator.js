require('dotenv').config()
const jwt = require('jsonwebtoken')
const { Permission, Rol, PermissionRol } = require('../models')
const { Op } = require('sequelize')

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
  try {
    const payload = jwt.verify(token, process.env.SESSION_SECRET)
    req.user = payload
  } catch (error) {
    return res.status(401).json({ error: 'Token invalido' })
  }
  next()
}
const hasPermission = (permissionName) => {
  return async (req, res, next) => {
    const { user } = req
    if (!user || !user.rol) {
      return res.status(401).json({ message: 'Unauthorized' })
    }
    const rols = await Rol.findAll({
      attributes: ['id', 'rolName'],
      where: [{ rolName: { [Op.eq]: `${user.rol}` } }],
      raw: true
    })
    const permissions = await Permission.findAll({
      attributes: ['id', 'name'],
      where: [{ name: { [Op.eq]: `${permissionName}` } }],
      raw: true
    })

    if (!rols.length || !permissions.length) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const permissionsAndRol = await PermissionRol.findAll()
    const allowed = permissionsAndRol.some((permission) => {
      return permission.idRol === rols[0].id && permission.idPermission === permissions[0].id
    })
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

module.exports = { generateToken, verifyToken, checkToken, decodeToken, hasPermission }
