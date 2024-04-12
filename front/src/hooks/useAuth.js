import { useState } from 'react'
import { sendEmailResetPass, resetPass } from '../services/auth'

export const useAuth = () => {
  const [error, setError] = useState(null)
  const sendEmailResetPassword = async (email) => {
    try {
      const res = await sendEmailResetPass(email)
      return res
    } catch (error) {
      setError(error)
    }
  }
  const resetPassword = async (token, password) => {
    try {
      const res = await resetPass(token, password)
      return res
    } catch (error) {
      setError(error)
    }
  }
  return { sendEmailResetPassword, resetPassword, error }
}
