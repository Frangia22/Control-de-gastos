const { userService } = require('../services')

const getUsers = async (req, res) => {
  try {
    const users = await userService.getUsers(req, res)
    res.json(users)
  } catch (error) {
    res.status(404).json({ error: 'Users not found' })
  }
}
module.exports = {
  getUsers
}
