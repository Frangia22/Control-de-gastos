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
