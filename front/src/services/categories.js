const API_URL = import.meta.env.VITE_API_URL
const token = window.localStorage.getItem('token')

export const getAllCategories = () => {
  return fetch(`${API_URL}categories`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
