const API_URL = import.meta.env.VITE_API_URL

const authHeaders = () => ({
  Authorization: `Bearer ${window.localStorage.getItem('token')}`
})

const handleJsonResponse = async (response) => {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || data.message || 'Error en la solicitud')
  }
  return data
}

export const getAllCategories = async () => {
  const response = await fetch(`${API_URL}categories`, {
    headers: authHeaders()
  })
  const data = await handleJsonResponse(response)
  return Array.isArray(data) ? data : []
}
