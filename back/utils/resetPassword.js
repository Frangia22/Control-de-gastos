const nodemailer = require('nodemailer')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const logger = require('./winstonLogger')

function passwordStamp (passwordHash) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(String(passwordHash)).digest('hex')
}

const sendEmailReset = async (email, token) => {
  const transport = {
    host: process.env.HOST_EMAIL,
    port: process.env.PORT_EMAIL,
    secure: false,
    auth: {
      user: process.env.EMAIL_ADDRESS,
      pass: process.env.EMAIL_PASSWORD
    }
  }
  if (process.env.SMTP_ALLOW_INVALID_CERT === 'true') {
    transport.tls = { rejectUnauthorized: false }
  }
  const transporter = nodemailer.createTransport(transport)
  const mailOptions = {
    from: process.env.EMAIL_ADDRESS_FROM,
    to: email,
    subject: 'Restablecimiento de contraseña',
    html: `Hola, <br> Para restablecer tu contraseña haz clic en el siguiente enlace: ${process.env.FRONTEND_URL}/reset-password/${token} <br><br>Tenga en cuenta que el enlace expira en 10 minutos`
  }
  try {
    await transporter.sendMail(mailOptions)
  } catch (error) {
    logger.api.error('No se pudo enviar el correo de restablecimiento')
    throw new Error('No se pudo enviar el correo')
  }
}
const generateResetToken = (user) => {
  return jwt.sign(
    {
      email: user.email,
      stamp: passwordStamp(user.password)
    }, process.env.SESSION_SECRET,
    {
      expiresIn: '10m',
      audience: 'password-reset'
    })
}
module.exports = {
  sendEmailReset,
  generateResetToken,
  passwordStamp
}
