const API_URL = import.meta.env.VITE_API_URL
const token = window.localStorage.getItem('token')

export const getProjections = () => {
  return fetch(`${API_URL}projections`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
}

export const getNotifications = () => {
  return fetch(`${API_URL}notifications`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
}
