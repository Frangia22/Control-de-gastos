const { roleService } = require('../services')

const getRols = async (req, res) => {
  try {
    const rols = await roleService.getRols(req, res)
    res.json(rols)
  } catch (error) {
    throw new Error(error)
  }
}
const createRole = async () => {

}
const updateRole = async () => {

}
const deleteRole = async () => {

}
module.exports = {
  getRols,
  createRole,
  updateRole,
  deleteRole
}
