const API_URL = import.meta.env.VITE_API_URL

const authHeaders = () => ({
  Authorization: `Bearer ${window.localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
})

const handleJsonResponse = async (response) => {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || data.message || 'Error en la solicitud')
  }
  if (data == null || typeof data !== 'object') {
    throw new Error('Respuesta inválida del servidor')
  }
  if (data.error) {
    throw new Error(data.error)
  }
  return data
}

export const getDataUserByPk = async () => {
  const userId = window.localStorage.getItem('idUser')
  if (!userId) {
    throw new Error('No hay sesión activa.')
  }
  const res = await fetch(`${API_URL}users/${userId}`, {
    headers: authHeaders()
  })
  return handleJsonResponse(res)
}

export const updateDataUser = async (data) => {
  const userId = window.localStorage.getItem('idUser')
  if (!userId) {
    throw new Error('No hay sesión activa.')
  }
  const res = await fetch(`${API_URL}users/${userId}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  return handleJsonResponse(res)
}

export const updateStatusUser = async (id, data) => {
  const res = await fetch(`${API_URL}users/status/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  return handleJsonResponse(res)
}

export const getUsersAndRol = async (rows, search, page) => {
  const res = await fetch(`${API_URL}users/?size=${rows || 5}&search=${search || ''}&page=${page || 0}`, {
    headers: authHeaders()
  })
  return handleJsonResponse(res)
}
