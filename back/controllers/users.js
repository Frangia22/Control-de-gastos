const { userService } = require('../services')
const { sendServiceError } = require('../helpers/httpError')

const getUsers = async (req, res) => {
  try {
    const users = await userService.getUsers(req, res)
    res.json(users)
  } catch (error) {
    res.status(404).json({ error: 'Users not found' })
  }
}
const getOneUser = async (req, res) => {
  try {
    const user = await userService.getOneUser(req.params.id)
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' })
    res.json(user)
  } catch (error) {
    res.status(500).json({ error: 'No se pudo obtener el usuario' })
  }
}
const createUser = async (req, res) => {
  try {
    const user = await userService.createUser(req.body)
    user
      ? res.status(201).json({ message: 'User created' })
      : res.status(400).json({ error: 'Email alredy in use' })
  } catch (error) {
    res.status(500).json({ error: 'User not created' })
  }
}
const updateUser = async (req, res) => {
  try {
    const userUpdated = await userService.updateUser(req.params.id, req.body, req.user.idUser)
    userUpdated
      ? res.status(200).json({ message: 'User updated' })
      : res.status(400).json({ message: 'User not found' })
  } catch (error) {
    sendServiceError(res, error, 'User not updated')
  }
}
const updateStatusUser = async (req, res) => {
  try {
    const userUpdated = await userService.updateStatusUser(req.params.id, req.body)
    userUpdated
      ? res.status(200).json({ message: 'User updated' })
      : res.status(400).json({ message: 'User not found' })
  } catch (error) {
    sendServiceError(res, error, 'User not updated')
  }
}
const deleteUser = async (req, res) => {
  try {
    const deleteCount = await userService.deleteUser(req.params.id, req.user.idUser)
    deleteCount > 0
      ? res.status(200).json({ message: 'User/s deleted', count: deleteCount })
      : res.status(404).json({ error: 'User/s not found' })
  } catch (error) {
    sendServiceError(res, error, 'User/s not deleted')
  }
}
module.exports = {
  getUsers,
  getOneUser,
  createUser,
  updateUser,
  updateStatusUser,
  deleteUser
}
