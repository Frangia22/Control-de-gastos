import { createContext, useEffect, useState } from 'react'

export const AuthContext = createContext()
export function AuthProvider ({ children }) {
  const [user, setUser] = useState({ username: null, rol: null })
  const [token, setToken] = useState(null)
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
    window.localStorage.setItem('username', username)
    window.localStorage.setItem('rol', rol)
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
