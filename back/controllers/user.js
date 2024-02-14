const { userService } = require('../services')

const getUsers = async (req, res) => {
  try {
    const users = await userService.getUsers(req, res)
    res.json(users)
  } catch (error) {
    res.status(404).json({ error: 'Users not found' })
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
module.exports = {
  getUsers,
  createUser
}
