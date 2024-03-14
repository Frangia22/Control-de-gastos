const jwt = require('jsonwebtoken')

const generateToken = async (user) => {
  const { idUser, username, rol } = user
  return jwt.sign(
    {
      idUser,
      username,
      rol
    }, process.env.SESSION_SECRET,
    {
      expiresIn: '1h'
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
  if (!req.headers['authorization']) {
    return res.json({ error: 'No hay token' })
  }
  const token = req.headers['authorization']
  let payload
  try {
    payload = jwt.verify(token, process.env.SESSION_SECRET)
    // payload
  } catch (error) {
    return res.json({ error: 'Token invalido' })
  }
  next()
}

const decodeToken = async (token) => {
  return jwt.decode(token, null)
}

module.exports = { generateToken, verifyToken, checkToken, decodeToken }
