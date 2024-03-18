import { useContext } from 'react'
import { AuthContext } from '../context/useAuth'
import { Navigate } from 'react-router'

const ProtectedRoute = ({ children }) => {
  const { token, verifyExpirationToken } = useContext(AuthContext)
  if (!token || !verifyExpirationToken(token)) {
    return <Navigate to='/sign-in' replace />
  }
  return children
}

export default ProtectedRoute
