const API_URL = import.meta.env.VITE_API_URL

const authHeaders = () => ({
  Authorization: `Bearer ${window.localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
})

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'Error en la solicitud')
  }
  return data
}

export const getWalletPresets = async () => {
  const response = await fetch(`${API_URL}wallet-presets`, { headers: authHeaders() })
  return handleResponse(response)
}

export const getWallets = async () => {
  const response = await fetch(`${API_URL}savings/wallets`, { headers: authHeaders() })
  return handleResponse(response)
}

export const getWalletById = async (id) => {
  const response = await fetch(`${API_URL}savings/wallets/${id}`, { headers: authHeaders() })
  return handleResponse(response)
}

export const createWallet = async (payload) => {
  const response = await fetch(`${API_URL}savings/wallets`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  })
  return handleResponse(response)
}

export const renameWallet = async (id, payload) => {
  const response = await fetch(`${API_URL}savings/wallets/${id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  })
  return handleResponse(response)
}

export const deleteWallet = async (id) => {
  const response = await fetch(`${API_URL}savings/wallets/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  })
  return handleResponse(response)
}

export const registerWalletTransaction = async (walletId, payload) => {
  const response = await fetch(`${API_URL}savings/wallets/${walletId}/transactions`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  })
  return handleResponse(response)
}

export const transferBetweenWallets = async (payload) => {
  const response = await fetch(`${API_URL}savings/transfers`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  })
  return handleResponse(response)
}

export const getSavingsTotal = async () => {
  const response = await fetch(`${API_URL}savings/total`, { headers: authHeaders() })
  return handleResponse(response)
}

export const getDashboardPreferences = async () => {
  const response = await fetch(`${API_URL}users/preferences/dashboard`, { headers: authHeaders() })
  return handleResponse(response)
}

export const updateDashboardPreferences = async (payload) => {
  const response = await fetch(`${API_URL}users/preferences/dashboard`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload)
  })
  return handleResponse(response)
}
