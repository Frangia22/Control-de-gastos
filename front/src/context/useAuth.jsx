import { createContext, useCallback, useEffect, useState } from 'react'
import { verifyToken } from '../services/auth.js'
import { clearSessionStorage } from '../storage/clearSessionStorage'

export const AuthContext = createContext()
// What the server answers when it no longer accepts the session: the token
// expired, or it is not valid any more (bad signature, disabled or deleted
// account). Anything else, such as "Servicio no disponible", is not a verdict on
// the session, so it is kept.
const REJECTED_SESSION_ERRORS = ['Token expirado', 'Token invalido']
export function AuthProvider ({ children }) {
  const [user, setUser] = useState(() => {
    const newUser = window.localStorage.getItem('username')
    const newRol = window.localStorage.getItem('rol')
    const newPermissions = window.localStorage.getItem('permissions')
    return { username: newUser, rol: newRol, permissions: newPermissions }
  })
  const [token, setToken] = useState(() => {
    const newToken = window.localStorage.getItem('token')
    return newToken
  })
  useEffect(() => {
    const persistedToken = window.localStorage.getItem('token')
    if (persistedToken) {
      setToken(persistedToken || window.localStorage.getItem('token'))
      // Aquí puedes hacer una petición para verificar si el token sigue siendo válido
      // Si no lo es, puedes hacer logout y redireccionar al login
    }
  }, [])
  const verifyExpirationToken = useCallback(async (tokenToCheck) => {
    try {
      const isValidToken = await verifyToken(tokenToCheck)
      if (!REJECTED_SESSION_ERRORS.includes(isValidToken?.error)) return true
      if (window.localStorage.getItem('token') !== tokenToCheck) return false
      setUser({ username: null, rol: null, permissions: null })
      setToken(null)
      clearSessionStorage()
      return false
    } catch {
      return true
    }
  }, [])
  const login = (userData) => {
    const { idUser, username, rol, permissions, token } = userData
    const newUser = username
    const newRol = rol
    const newPermissions = permissions
    setUser({ username: newUser, rol: newRol, permissions: newPermissions })
    setToken(token)
    window.localStorage.setItem('idUser', idUser)
    window.localStorage.setItem('username', newUser)
    window.localStorage.setItem('rol', newRol)
    window.localStorage.setItem('permissions', newPermissions)
    window.localStorage.setItem('token', token)
  }
  const logout = async () => {
    setUser({ username: null, rol: null })
    setToken(null)
    window.localStorage.removeItem('idUser')
    window.localStorage.removeItem('username')
    window.localStorage.removeItem('rol')
    window.localStorage.removeItem('permissions')
    window.localStorage.removeItem('token')
  }
  return (
    <AuthContext.Provider value={{ user, login, logout, token, verifyExpirationToken }}>
      {children}
    </AuthContext.Provider>
  )
}
