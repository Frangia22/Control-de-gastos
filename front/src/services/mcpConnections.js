const API_URL = import.meta.env.VITE_API_URL

const authHeaders = () => ({
  Authorization: `Bearer ${window.localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
})

const handleResponse = async (response) => {
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Error en la solicitud')
  }
  return data
}

export const listConnections = async () => {
  const response = await fetch(`${API_URL}mcp/connections`, { headers: authHeaders() })
  return handleResponse(response)
}

export const revokeConnection = async (authorizationId) => {
  const response = await fetch(`${API_URL}mcp/connections/${authorizationId}`, {
    method: 'DELETE',
    headers: authHeaders()
  })
  return handleResponse(response)
}
