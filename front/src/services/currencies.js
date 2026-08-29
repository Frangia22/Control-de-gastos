const API_URL = import.meta.env.VITE_API_URL

export const getCurrencies = async () => {
  const token = window.localStorage.getItem('token')
  const response = await fetch(`${API_URL}currencies`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  if (!response.ok) {
    throw new Error('Error al cargar monedas')
  }
  return response.json()
}
