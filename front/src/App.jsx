import { BrowserRouter, Route, Routes } from 'react-router-dom'
// import { DashIncomes } from './pages/DashIncomes'
import { Dashboard } from './pages/Dashboard'
import { Sidebar } from './partials/Sidebar'
import { Suspense, lazy } from 'react'
import { Sign } from './pages/Sign'
import { AuthProvider } from './context/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
const DashIncomes = lazy(() => import('./pages/DashIncomes'))

export function App () {
  return (
    <AuthProvider>
      <Suspense fallback={<><span className='loader' /><p>Cargando ...</p></>}>
        <BrowserRouter>
          <div className='flex'>
            <Sidebar />
            <Routes>
              <Route path='/sign-up' Component={() => <Sign title='Sign Up' to='/sign-in' />} />
              <Route path='/sign-in' Component={() => <Sign title='Log in' to='/sign-up' />} />
              <Route path='/income' element={<ProtectedRoute><DashIncomes /></ProtectedRoute>} />
              <Route path='/' element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            </Routes>
          </div>
        </BrowserRouter>
      </Suspense>
    </AuthProvider>
  )
}
