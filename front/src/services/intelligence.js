const API_URL = import.meta.env.VITE_API_URL
const token = window.localStorage.getItem('token')

export const getProjections = () => {
  return fetch(`${API_URL}projections`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then(async (response) => {
      if (!response.ok) return { conversionStatus: 'unavailable', projections: [] }
      const data = await response.json()
      return Array.isArray(data) ? { conversionStatus: 'ok', projections: data } : data
    })
    .catch(() => ({ conversionStatus: 'unavailable', projections: [] }))
}

export const getNotifications = () => {
  return fetch(`${API_URL}notifications`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then(async (response) => {
      if (!response.ok) return []
      const data = await response.json()
      return Array.isArray(data) ? data : []
    })
    .catch(() => [])
}

// Asks the server to send the user's alerts as push notifications. Reading them
// (getNotifications) never sends anything.
export const dispatchNotifications = async () => {
  const response = await fetch(`${API_URL}notifications/dispatch`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
  if (!response.ok) {
    throw new Error('No se pudieron enviar las notificaciones')
  }
  return response.json()
}
