const { hashPassword, comparePassword } = require('../helpers/hash')
const { User, Rol } = require('../models')
const { getPagination, PaginateData } = require('../helpers/pagination')
const { Op } = require('sequelize')
const { validateUserData, validatePassword } = require('../helpers/validations')
const { httpError, isUniqueViolation } = require('../helpers/httpError')

const DELETE_USER_BATCH_MAX = 20
const LAST_ADMIN_MESSAGE = 'No se puede eliminar, deshabilitar ni quitar el rol al último administrador activo'

// Runs `work` in a transaction that first locks the active administrators and
// checks that one of them stays once the change is applied. The lock is what
// makes this safe: two admins removing each other at the same moment queue up
// instead of both passing the check, and the decision uses the rows as they are
// under the lock, never an earlier read. Only active admins count, because a
// disabled one cannot sign in.
//   removing: ids that are being deleted.
//   change:   { id, status, idRol } being applied to one account (undefined = unchanged).
async function keepingAnAdmin ({ removing = [], change = null }, work) {
  return User.sequelize.transaction(async (transaction) => {
    const adminRole = await Rol.findOne({ where: { rolName: 'Admin' }, attributes: ['id'], transaction })
    if (adminRole) {
      const admins = await User.findAll({
        where: { idRol: adminRole.id, status: true },
        attributes: ['id'],
        raw: true,
        lock: transaction.LOCK.UPDATE,
        transaction
      })
      const stays = new Set(admins.map((admin) => Number(admin.id)))
      removing.forEach((id) => stays.delete(Number(id)))
      if (change) {
        const target = await User.findByPk(change.id, { attributes: ['id', 'idRol', 'status'], lock: transaction.LOCK.UPDATE, transaction })
        stays.delete(Number(change.id))
        if (target) {
          const finalStatus = change.status === undefined ? Boolean(target.status) : change.status
          const finalRole = change.idRol == null ? target.idRol : change.idRol
          if (finalStatus && Number(finalRole) === Number(adminRole.id)) stays.add(Number(change.id))
        }
      }
      if (admins.length > 0 && stays.size === 0) {
        throw httpError(LAST_ADMIN_MESSAGE, 400)
      }
    }
    return work(transaction)
  })
}

function statusValue (value) {
  if (value === true || value === 1 || value === '1') return true
  if (value === false || value === 0 || value === '0') return false
  return null
}

function withoutUndefined (fields) {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined))
}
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
    if (findEmailExists.length > 0) return false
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
    // A request that raced this one took the email first: same answer as the check above.
    if (isUniqueViolation(error)) return false
    throw new Error(error)
  }
}
const sameText = (left, right) => String(left || '').trim().toLowerCase() === String(right || '').trim().toLowerCase()

// Sign-in and password recovery look an account up by email OR username, so a
// new value must be free in both columns or two rows would answer to one login.
async function assertIdentityAvailable (id, values) {
  if (values.length === 0) return
  const taken = await User.findOne({
    attributes: ['id'],
    where: {
      id: { [Op.ne]: id },
      [Op.or]: [{ email: { [Op.in]: values } }, { username: { [Op.in]: values } }]
    }
  })
  if (taken) {
    throw httpError('El email o el usuario ya está registrado', 409)
  }
}

const updateUser = async (id, bodyData, actorId) => {
  const { firstname, lastname, username, email, password = null, newPassword = null, status, idRol } = bodyData
  const errors = await validateUserData(bodyData, true)
  if (Object.keys(errors).length > 0) {
    throw new Error(JSON.stringify(errors))
  }
  try {
    const findUserExist = await User.findByPk(id)
    if (findUserExist == null) return false

    const changedIdentity = [
      email !== undefined && !sameText(email, findUserExist.email) ? email : null,
      username !== undefined && !sameText(username, findUserExist.username) ? username : null
    ].filter(Boolean)
    const isSelf = actorId == null || String(actorId) === String(id)

    if (newPassword != null && !validatePassword(newPassword)) {
      throw httpError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un carácter especial', 400)
    }
    await assertIdentityAvailable(id, changedIdentity)

    // Changing who you sign in as (or the password) needs the current password,
    // so a stolen session token alone cannot take the account over. An admin
    // editing someone else's profile does not know that password.
    const needsCurrentPassword = newPassword != null || (isSelf && changedIdentity.length > 0)
    if (needsCurrentPassword) {
      if (password == null || password === '') {
        throw httpError('Ingresá tu contraseña actual para confirmar el cambio', 400)
      }
      if (!(await comparePassword(password, findUserExist.password))) {
        throw httpError('La contraseña actual es incorrecta', 403)
      }
    }

    const userData = withoutUndefined({
      firstname,
      lastname,
      username,
      email,
      password: newPassword != null ? await hashPassword(newPassword) : undefined,
      status,
      idRol
    })
    // Only a change of status to inactive or of role can remove an administrator.
    // The decision to check is made from the request alone; whether an admin
    // really stays is decided under the lock, from the rows as they are then.
    const touchesAdminPower = statusValue(status) === false || idRol != null
    if (touchesAdminPower) {
      const change = { id: Number(id), status: statusValue(status) ?? undefined, idRol }
      return await keepingAnAdmin({ change }, (transaction) => User.update(userData, { where: { id }, transaction }))
    }
    return await User.update(userData, { where: { id } })
  } catch (error) {
    if (error.statusCode) throw error
    if (isUniqueViolation(error)) throw httpError('El email o el usuario ya está registrado', 409)
    throw new Error(error)
  }
}
const updateStatusUser = async (id, bodyData) => {
  const status = statusValue(bodyData && bodyData.status)
  if (status === null) {
    throw httpError('El estado es inválido', 400)
  }
  try {
    const findUserExist = await User.findByPk(id)
    if (findUserExist != null) {
      if (status === false) {
        return await keepingAnAdmin({ change: { id: Number(id), status } }, (transaction) => User.update({ status }, { where: { id }, transaction }))
      }
      return await User.update({ status }, { where: { id } })
    }
    return false
  } catch (error) {
    if (error.statusCode) throw error
    throw new Error(error)
  }
}
const deleteUser = async (idsParam, actorId) => {
  const raw = String(idsParam).split(',').map((part) => part.trim()).filter(Boolean)
  if (raw.length === 0 || raw.length > DELETE_USER_BATCH_MAX) {
    throw httpError('La cantidad de usuarios a eliminar no es válida', 400)
  }
  const ids = raw.map((part) => Number(part))
  if (ids.some((id) => !Number.isInteger(id) || id <= 0)) {
    throw httpError('Cada id debe ser un entero positivo', 400)
  }
  if (ids.includes(Number(actorId))) {
    throw httpError('No podés eliminar tu propio usuario', 400)
  }
  return keepingAnAdmin({ removing: ids }, (transaction) => User.destroy({ where: { id: ids }, transaction }))
}
module.exports = {
  getUsers,
  getOneUser,
  createUser,
  updateUser,
  updateStatusUser,
  deleteUser
}
