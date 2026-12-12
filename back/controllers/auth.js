const { authService } = require('../services')
const { describeError } = require('../helpers/publicError')

const signIn = async (req, res) => {
  try {
    const { email, password } = req.body
    const token = await authService.singIn(email, password)
    res.status(200).json(token)
  } catch (error) {
    if (error.message === 'User or password incorrect' || error.message === 'Password incorrect') {
      res.status(401).json({ error: 'Usuario o contraseña incorrectos' })
    } else if (error.message === 'User disabled') {
      res.status(403).json({ error: 'Usuario deshabilitado' })
    } else if (error.message === 'User role not configured') {
      res.status(500).json({ error: 'El usuario no tiene un rol asignado. Contactá al administrador.' })
    } else {
      res.status(500).json({ error: 'Error interno del servidor' })
    }
  }
}
const singUp = async (req, res) => {
  try {
    const user = await authService.signUp(req.body)
    if (user) {
      res.status(200).json({ message: 'User created' })
    }
  } catch (error) {
    if (error.statusCode && error.statusCode < 500) {
      res.status(error.statusCode).json({ error: error.message })
    } else if (error.message === 'Username or email empty') {
      res.status(400).json({ error: 'Ingrese un correo electrónico válido' })
    } else if (error.message === 'Password empty') {
      res.status(400).json({ error: 'La contraseña no puede estar vacía' })
    } else if (error.message === 'El email o username ya esta registrado') {
      res.status(400).json({ error: error.message })
    } else {
      res.status(500).json({ error: 'No se pudo crear el usuario' })
    }
  }
}
/* Con POST const verifyToken = async (req, res) => {
  const { token } = req.body
  try {
    const decodedToken = await authService.verifyToken(token)
    res.status(200).json({ message: 'User authenticado', decodedToken })
  } catch (error) {
    if (error.message === 'Token not provided') {
      res.status(404).json({ error: 'No hay token' })
    } else if (error.message === 'TokenExpiredError: jwt expired') {
      res.status(401).json({ error: 'Token expirado' })
    } else {
      console.error(error)
      res.status(500).json({ error: error.message })
    }
  }
} */
const verifyToken = async (req, res) => {
  try {
    const decodedToken = await authService.verifyToken(req, res)
    res.status(200).json({ message: 'User authenticado', decodedToken })
  } catch (error) {
    if (error.statusCode && error.statusCode < 600) {
      res.status(error.statusCode).json({ error: error.message })
    } else if (error.message === 'Token not provided') {
      res.status(404).json({ error: 'No hay token' })
    } else if (error.message === 'TokenExpiredError: jwt expired') {
      res.status(401).json({ error: 'Token expirado' })
    } else {
      const { status, message } = describeError(error, 'Verify token')
      res.status(status).json({ error: message })
    }
  }
}
const sendEmailResetPassword = async (req, res) => {
  const { email } = req.body
  try {
    await authService.sendEmailResetPassword(email)
    res.status(200).json({
      success: true,
      message: 'Si el correo está registrado, vas a recibir instrucciones para restablecer la contraseña.'
    })
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}
const resetPassword = async (req, res) => {
  const { token, password } = req.body
  try {
    const resetPassword = await authService.resetPassword(token, password)
    if (resetPassword) {
      res.status(200).json({ success: true, message: 'Contraseña reestablecida con exito' })
    }
  } catch (error) {
    if (error.statusCode && error.statusCode < 500) {
      res.status(error.statusCode).json({ error: error.message })
    } else if (error.message === 'Token not provided') {
      res.status(400).json({ error: 'Token not provided' })
    } else if (error.message === 'Token not valid') {
      res.status(403).json({ error: 'Token not valid' })
    } else if (error.message === 'Token expired') {
      res.status(403).json({ error: 'Token expirado' })
    } else {
      res.status(500).json({ error: 'Error interno del servidor' })
    }
  }
}
module.exports = {
  signIn,
  singUp,
  verifyToken,
  sendEmailResetPassword,
  resetPassword
}
