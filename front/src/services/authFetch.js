const API_URL = import.meta.env.VITE_API_URL

export const authHeaders = (extra = {}) => ({
  Authorization: `Bearer ${window.localStorage.getItem('token') || ''}`,
  ...extra
})

export const authFetch = (path, options = {}) => {
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {})
    }
  })
}
