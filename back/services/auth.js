const { comparePassword, hashPassword } = require('../helpers/hash')
const { User, Rol, Permission } = require('../models')
const { Op } = require('sequelize')
const jwt = require('../helpers/tokengenator')
const jsonWebToken = require('jsonwebtoken')
const { generateResetToken, sendEmailReset } = require('../utils/resetPassword')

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
      throw new Error('User or password incorrect')
    }

    const foundUser = users[0]

    if (!foundUser.status) {
      throw new Error('User disabled')
    }

    const validPassword = await comparePassword(password, foundUser.password)
    if (!validPassword) {
      throw new Error('Password incorrect')
    }

    return buildSessionForUser(foundUser)
  } catch (error) {
    throw error
  }
}
const signUp = async (user) => {
  const { email, password } = user
  if (email === '') {
    throw new Error('Username or email empty')
  }
  if (password === '') {
    throw new Error('Password empty')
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
      idRol: 2
    })
    return user
  } catch (error) {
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
  const { token } = req.query
  if (token === '') {
    throw new Error('Token not provided')
  }
  try {
    const decoded = await jsonWebToken.verify(token, process.env.SESSION_SECRET)
    return decoded
  } catch (error) {
    throw new Error(error)
  }
}
const sendEmailResetPassword = async (email) => {
  try {
    const user = await User.findOne({ where: { email } })
    if (!user) {
      throw new Error('El correo electrónico proporcionado no está asociado a ninguna cuenta')
    }
    const token = await generateResetToken(email)
    await sendEmailReset(email, token)
    return { success: true }
  } catch (error) {
    throw new Error(error.message)
  }
}
const resetPassword = async (token, password) => {
  if (token === '') {
    throw new Error('Token not provided')
  }
  try {
    const decoded = await jsonWebToken.verify(token, process.env.SESSION_SECRET)
    if (!decoded) {
      throw new Error('Token not valid')
    }
    const { email } = decoded
    const user = await User.findOne({ where: { email } })
    if (!user) {
      throw new Error('El correo electrónico proporcionado no está asociado a ninguna cuenta.')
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
    if (error.message === 'jwt expired') {
      throw new Error('Token expired')
    } else {
      throw new Error('No se pudo restablecer la contraseña. Inténtelo de nuevo más tarde.')
    }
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
