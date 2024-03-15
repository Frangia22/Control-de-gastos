import { useContext } from 'react'
import { AuthContext } from '../context/useAuth'
import { Navigate } from 'react-router'

const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext)
  if (!token) {
    return <Navigate to='/sign-in' replace />
  }
  return children
}

export default ProtectedRoute
