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
  return data
}

export const getBudgets = async () => {
  const response = await fetch(`${API_URL}budgets`, {
    headers: authHeaders()
  })
  return handleJsonResponse(response)
}

export const createBudget = async (data) => {
  const response = await fetch(`${API_URL}budgets`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  return handleJsonResponse(response)
}

export const updateBudget = async (id, data) => {
  const response = await fetch(`${API_URL}budgets/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  return handleJsonResponse(response)
}

export const deleteBudget = async (id) => {
  const response = await fetch(`${API_URL}budgets/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  })
  return handleJsonResponse(response)
}

export const getBudgetsStatus = async () => {
  const response = await fetch(`${API_URL}budgets/status`, {
    headers: authHeaders()
  })
  return handleJsonResponse(response)
}
