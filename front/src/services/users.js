const API_URL = import.meta.env.VITE_API_URL
const userId = window.localStorage.getItem('idUser')
export const getDataUserByPk = async () => {
  try {
    const res = await fetch(`${API_URL}users/${window.localStorage.getItem('idUser') || userId}`)
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const updateDataUser = async (data) => {
  try {
    const res = await fetch(`${API_URL}users/${window.localStorage.getItem('idUser') || userId}`, {
      method: 'PUT',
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
export const updateStatusUser = async (id, data) => {
  try {
    const res = await fetch(`${API_URL}users/status/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${window.localStorage.getItem('token')}`
      },
      body: JSON.stringify(data)
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const getUsersAndRol = async (rows, search, page) => {
  try {
    const res = await fetch(`${API_URL}users/?size=${rows || 5}&search=${search || ''}&page=${page || 0}`, {
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem('token')}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
