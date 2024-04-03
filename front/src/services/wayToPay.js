const API_URL = import.meta.env.VITE_API_URL
export const getAllPayments = () => {
  return fetch(`${API_URL}way-to-pay`)
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
