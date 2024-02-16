const { comparePassword } = require('../helpers/hash')
const { User, Rol } = require('../models')
const jwt = require('../helpers/tokengenator')

const singIn = async (email, password) => {
  // eslint-disable-next-line no-useless-catch
  try {
    const user = await User.findAll({
      where: {
        email
      },
      attributes: ['id', 'firstname', 'lastname', 'username', 'email', 'password', 'status'],
      include: [
        {
          model: Rol,
          attributes: ['rolName']
        }
      ]
    })
    if (!user || user.length === 0) {
      throw new Error('User or password incorrect')
    }
    const activeUser = (user[0].status === true)
    if (!activeUser) {
      throw new Error('User disabled')
    }
    const validPassword = await comparePassword(password, user[0].password)
    if (!validPassword) {
      throw new Error('Password incorrect')
    }
    const token = await jwt.generateToken({
      user: user[0].id,
      username: user[0].nombreUsuario,
      rol: user[0].Rol.nombreRol
    })
    return ({ token })
  } catch (error) {
    throw error
  }
}
module.exports = {
  singIn
}
