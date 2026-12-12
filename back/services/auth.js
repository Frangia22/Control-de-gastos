const { comparePassword, hashPassword } = require('../helpers/hash')
const { User, Rol, Permission } = require('../models')
const { Op } = require('sequelize')
const jwt = require('../helpers/tokengenator')
const jsonWebToken = require('jsonwebtoken')
const { generateResetToken, sendEmailReset, passwordStamp } = require('../utils/resetPassword')
const { validatePassword } = require('../helpers/validations')
const { httpError, isUniqueViolation } = require('../helpers/httpError')
const logger = require('../utils/winstonLogger')

const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NEUTRAL_RESET = { success: true }

const buildSessionForUser = async (user) => {
  if (!user?.Rol?.id) {
    throw new Error('User role not configured')
  }

  const permission = await Permission.findAll({
    attributes: ['name'],
    include: [{
      model: Rol,
      where: { id: user.Rol.id },
      through: {
        attributes: []
      }
    }],
    raw: true
  })
  const permissions = permission.map(permiss => permiss.name)

  const token = await jwt.generateToken({
    idUser: user.id,
    username: user.username,
    rol: user.Rol.rolName,
    permissions
  })
  const decodedToken = await jwt.decodeToken(token)
  return { token, decodedToken }
}

let dummyHash
const getDummyHash = () => {
  if (!dummyHash) dummyHash = hashPassword('not-a-real-password')
  return dummyHash
}

const singIn = async (email, password) => {
  // eslint-disable-next-line no-useless-catch
  try {
    const users = await User.findAll({
      where: {
        [Op.or]: [
          { username: email },
          { email }
        ]
      },
      attributes: ['id', 'firstname', 'lastname', 'username', 'email', 'password', 'status'],
      include: [
        {
          model: Rol,
          attributes: ['id', 'rolName']
        }
      ]
    })

    if (!users || users.length === 0) {
      // Same cost as a real check, so response time does not reveal which logins exist.
      await comparePassword(password, await getDummyHash())
      throw new Error('User or password incorrect')
    }

    // Several rows can share a login (email and username are not unique). Use
    // the one whose password matches instead of an arbitrary first row.
    let foundUser = null
    for (const candidate of users) {
      if (await comparePassword(password, candidate.password)) {
        foundUser = candidate
        break
      }
    }
    if (!foundUser) {
      throw new Error('Password incorrect')
    }

    // Only someone who proved the password learns the account is disabled.
    if (!foundUser.status) {
      throw new Error('User disabled')
    }

    return buildSessionForUser(foundUser)
  } catch (error) {
    throw error
  }
}
const signUp = async (user) => {
  const { email, password } = user
  if (!email) {
    throw new Error('Username or email empty')
  }
  if (!password) {
    throw new Error('Password empty')
  }
  if (!EMAIL_ADDRESS.test(email)) {
    throw httpError('Ingrese un correo electrónico válido', 400)
  }
  if (!validatePassword(password)) {
    throw httpError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un carácter especial', 400)
  }
  const defaultRole = await Rol.findOne({ where: { rolName: 'Cliente' }, attributes: ['id'] })
  if (!defaultRole) {
    throw new Error('Default role missing')
  }
  const userExists = await User.findOne({
    where: {
      [Op.or]: [
        { username: email },
        { email }
      ]
    }
  })
  if (userExists) {
    throw new Error('El email o username ya esta registrado')
  }
  const hashedPassword = await hashPassword(password)
  try {
    const user = await User.create({
      username: email,
      email,
      password: hashedPassword,
      status: true,
      idRol: defaultRole.id
    })
    return user
  } catch (error) {
    if (isUniqueViolation(error)) throw new Error('El email o username ya esta registrado')
    throw new Error(error)
  }
}
/* Con POST const verifyToken = async (token) => {
  if (token === '') {
    throw new Error('Token not provided')
  }
  try {
    const decoded = await jsonWebToken.verify(token, process.env.SESSION_SECRET)
    return decoded
  } catch (error) {
    throw new Error(error)
  }
} */
const verifyToken = async (req, res) => {
  const header = req.headers && req.headers.authorization
  const bearer = header && header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : ''
  const token = bearer || (req.query && req.query.token)
  if (!token) {
    throw new Error('Token not provided')
  }
  let decoded
  try {
    decoded = await jsonWebToken.verify(token, process.env.SESSION_SECRET)
  } catch (error) {
    // The app listens for this exact message to end an expired session.
    if (error.name === 'TokenExpiredError') throw new Error(error)
    throw httpError('Token invalido', 401)
  }
  if (decoded.aud === 'password-reset') {
    throw httpError('Token invalido', 401)
  }
  // A signed token is not enough: the account must still exist and be active.
  let user
  try {
    user = await User.findByPk(decoded.idUser, { attributes: ['id', 'status'] })
  } catch (error) {
    // Keep the cause: a bug here must not look like an outage with no trace.
    logger.api.error(`verifyToken could not read the account: ${error && error.message}`)
    throw httpError('Servicio no disponible', 503)
  }
  if (!user || !user.status) {
    throw httpError('Token invalido', 401)
  }
  return decoded
}
const sendEmailResetPassword = async (email) => {
  const user = await User.findOne({ where: { email } })
  if (!user) return NEUTRAL_RESET
  const token = generateResetToken(user)
  await sendEmailReset(email, token)
  return NEUTRAL_RESET
}
const resetPassword = async (token, password) => {
  if (token === '') {
    throw new Error('Token not provided')
  }
  try {
    const decoded = await jsonWebToken.verify(token, process.env.SESSION_SECRET, { audience: 'password-reset' })
    if (!decoded || !decoded.email || !decoded.stamp) {
      throw new Error('Token not valid')
    }
    if (!validatePassword(password)) {
      throw httpError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un carácter especial', 400)
    }
    const { email } = decoded
    const user = await User.findOne({ where: { email } })
    if (!user || passwordStamp(user.password) !== decoded.stamp) {
      throw new Error('Token not valid')
    }
    const hashedPassword = await hashPassword(password)
    const updatedPassword = await User.update(
      { password: hashedPassword },
      {
        where: {
          email
        }
      })
    return updatedPassword
  } catch (error) {
    if (error.statusCode) throw error
    if (error.message === 'jwt expired') throw new Error('Token expired')
    if (error.message === 'Token not valid' || error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      throw new Error('Token not valid')
    }
    throw new Error('No se pudo restablecer la contraseña. Inténtelo de nuevo más tarde.')
  }
}
module.exports = {
  singIn,
  buildSessionForUser,
  signUp,
  verifyToken,
  sendEmailResetPassword,
  resetPassword
}
