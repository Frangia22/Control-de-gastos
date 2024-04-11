import { useState, useEffect } from 'react'
import { verifyToken } from '../services/movements'

export const useAuth = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = window.localStorage.getItem('token')
    if (token) {
      verifyToken(token)
        .then(data => {
          setUser(data.decodedToken)
        })
        .catch(error => {
          console.error('Error verifying token:', error)
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  const isAuthenticated = !!user

  return { user, isAuthenticated, loading }
}
