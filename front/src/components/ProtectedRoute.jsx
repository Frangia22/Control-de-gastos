import { useContext, useEffect } from 'react'
import { AuthContext } from '../context/useAuth'
import { Navigate } from 'react-router-dom'

const ProtectedRoute = ({ children, permission = 'viewMovements' }) => {
  const { token, user, verifyExpirationToken } = useContext(AuthContext)

  useEffect(() => {
    if (token) verifyExpirationToken(token)
  }, [token, verifyExpirationToken])

  if (!token) {
    return <Navigate to='/sign-in' replace />
  }
  const permissions = user?.permissions
  if (permissions == null || !permissions.includes(permission)) {
    return <Navigate to='/forbidden' replace />
  }
  return children
}

export default ProtectedRoute
