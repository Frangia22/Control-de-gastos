const { hashPassword, comparePassword } = require('../helpers/hash')
const { User, Rol } = require('../models')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Op } = require('sequelize')
const { validateUserData } = require('../helpers/validations')
const getUsers = async (req, res) => {
  try {
    const { page, size, search } = req.query
    const { limit, offset } = await getPagination(page, size)
    const condition = search ? { [Op.or]: [{ username: { [Op.substring]: `${search}` } }, { email: { [Op.like]: `%${search}%` } }] } : null
    const users = await User.findAndCountAll(
      {
        attributes: ['id', 'firstname', 'lastname', 'username', 'email', 'status'],
        include: [
          {
            model: Rol,
            attributes: ['rolName']
          }
        ],
        where: condition,
        limit,
        offset,
        raw: true
      })
    return PaginateData(users, page, limit)
  } catch (err) {
    console.error(err)
    throw new Error(err)
  }
}
const getOneUser = async (id) => {
  try {
    const user = await User.findByPk(id, {
      attributes: ['id', 'firstname', 'lastname', 'username', 'email', 'status'],
      include: [
        {
          model: Rol,
          attributes: ['rolName']
        }
      ]
    })
    return user
  } catch (error) {
    throw new Error(error)
  }
}
const getRols = async (req, res) => {
  try {
    const rols = await Rol.findAll({
      attributes: ['id', 'rolName']
    })
    return rols
  } catch (error) {
    throw new Error(error)
  }
}
const createUser = async (userData) => {
  const errors = await validateUserData(userData)
  if (Object.keys(errors).length > 0) {
    throw new Error(JSON.stringify(errors))
  }
  try {
    const findEmailExists = await User.findAll({
      where: {
        email: userData.email
      }
    })
    if (findEmailExists.lenght > 0) return false
    const hashedPassword = await hashPassword(userData.password)
    const user = await User.create({
      firstname: userData.firstname,
      lastname: userData.lastname,
      username: userData.username,
      email: userData.email,
      password: hashedPassword,
      status: userData.status,
      idRol: userData.idRol
    })
    return user
  } catch (error) {
    throw new Error(error)
  }
}
const updateUser = async (id, bodyData) => {
  let { firstname, lastname, username, email, password = null, newPassword = null, status, idRol } = bodyData
  let userData = {}
  const errors = await validateUserData(bodyData, true)
  if (Object.keys(errors).length > 0) {
    throw new Error(JSON.stringify(errors))
  }
  try {
    const findUserExist = await User.findByPk(id)
    if (findUserExist != null) {
      if (password != null && newPassword != null) {
        const matchPass = await comparePassword(password, findUserExist.password)
        if (matchPass) {
          password = await hashPassword(newPassword)
          userData = { firstname, lastname, username, email, password, status, idRol }
        } else {
          throw new Error('Password incorrect value')
        }
      } else {
        userData = { firstname, lastname, username, email, status, idRol }
      }
      const userUpdated = await User.update(userData, {
        where: {
          id
        }
      })
      return userUpdated
    }
    return false
  } catch (error) {
    throw new Error(error)
  }
}
const updateStatusUser = async (id, bodyData) => {
  try {
    const findUserExist = await User.findByPk(id)
    if (findUserExist != null) {
      const userUpdated = await User.update(bodyData, {
        where: {
          id
        }
      })
      return userUpdated
    }
    return false
  } catch (error) {
    throw new Error(error)
  }
}
const deleteUser = async (req, res) => {
  try {
    const ids = req.split(',')
    const deleteCount = await User.destroy({
      where: {
        id: ids
      }
    })
    return deleteCount
  } catch (error) {
    throw new Error(error)
  }
}
module.exports = {
  getUsers,
  getOneUser,
  getRols,
  createUser,
  updateUser,
  updateStatusUser,
  deleteUser
}
