import { createContext, useEffect, useState } from 'react'

export const AuthContext = createContext()
export function AuthProvider ({ children }) {
  const [user, setUser] = useState(() => {
    const newUser = window.localStorage.getItem('username')
    const newRol = window.localStorage.getItem('rol')
    return { username: newUser, rol: newRol }
  })
  const [token, setToken] = useState(() => {
    const newToken = window.localStorage.getItem('token')
    return newToken
  })
  useEffect(() => {
    const persistedToken = window.localStorage.getItem('token')
    if (persistedToken) {
      setToken(persistedToken)
      // Aquí puedes hacer una petición para verificar si el token sigue siendo válido
      // Si no lo es, puedes hacer logout y redireccionar al login
    }
  }, [])
  const login = (userData) => {
    const { idUser, username, rol, token } = userData
    const newUser = username
    const newRol = rol
    setUser({ username: newUser, rol: newRol })
    setToken(token)
    window.localStorage.setItem('idUser', idUser)
    window.localStorage.setItem('username', newUser)
    window.localStorage.setItem('rol', newRol)
    window.localStorage.setItem('token', token)
  }
  const logout = async () => {
    setUser({ username: null, rol: null })
    setToken(null)
    window.localStorage.removeItem('idUser')
    window.localStorage.removeItem('username')
    window.localStorage.removeItem('rol')
    window.localStorage.removeItem('token')
  }
  return (
    <AuthContext.Provider value={{ user, login, logout, token }}>
      {children}
    </AuthContext.Provider>
  )
}
