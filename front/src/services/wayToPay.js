import { authFetch } from './authFetch'

export const getAllPayments = () => {
  return authFetch('way-to-pay')
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
