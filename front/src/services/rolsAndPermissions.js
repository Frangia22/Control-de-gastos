const API_URL = import.meta.env.VITE_API_URL
export const getRolsAndPermissions = async () => {
  try {
    const res = await fetch(`${API_URL}rols/and-permissions`)
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const getRols = async () => {
  try {
    const res = await fetch(`${API_URL}rols`)
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const getPermisisons = async () => {
  try {
    const res = await fetch(`${API_URL}rols/permissions`)
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const assignPermission = async (data) => {
  try {
    const res = await fetch(`${API_URL}rols/assign-permission`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const deletePermission = async (data) => {
  try {
    const res = await fetch(`${API_URL}rols/delete-permission/${data.idRol}&${data.idPermission}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
