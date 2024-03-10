const API_URL = 'http://localhost:4001/v1/'
export const getAllPayments = () => {
  return fetch(`${API_URL}way-to-pay`)
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
