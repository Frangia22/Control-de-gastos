import { useContext } from 'react'
import { AuthContext } from '../context/useAuth'
import { Navigate } from 'react-router-dom'

const ProtectedRoute = ({ children, permission = 'viewMovements' }) => {
  const { token, user, verifyExpirationToken } = useContext(AuthContext)
  if (!token || !verifyExpirationToken(token)) {
    return <Navigate to='/sign-in' replace />
  }
  // console.log(user.permissions.includes(permission))
  if (!user.permissions.includes(permission)) {
    return <Navigate to='/forbidden' replace />
  }
  return children
}

export default ProtectedRoute
