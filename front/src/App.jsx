import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Suspense, lazy } from 'react'
import { Sign } from './pages/Sign'
import { AuthProvider } from './context/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import { NotFound } from './pages/NotFound'
import { SkeletonIncomeExpense } from './components/skeletons/SkeletonIncomeExpense'
import { SkeletonAccount } from './components/skeletons/SkeletonAccount'
import { Forbidden } from './pages/Forbidden'
import { Users } from './pages/Users'
import { Config } from './pages/Config'
import { SkeletonSign } from './components/skeletons/SkeletonSing'
import { ForgotPassword } from './pages/ForgotPasword'
import { SkeletonDashboard } from './components/skeletons/SkeletonDashboard'
import { Home } from './pages/Home'
const Account = lazy(() => import('./pages/Account'))
const Expenses = lazy(() => import('./pages/Expenses'))
const Income = lazy(() => import('./pages/Income'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Budgets = lazy(() => import('./pages/Budgets'))
const Savings = lazy(() => import('./pages/Savings'))
const AiConnections = lazy(() => import('./pages/AiConnections'))
const AiConnectionSuccess = lazy(() => import('./pages/AiConnectionSuccess'))
const AiOAuthConsent = lazy(() => import('./pages/AiOAuthConsent'))

export function App () {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path='/sign-up' Component={() => <SkeletonSign><Sign title='Sign Up' to='/sign-in' /></SkeletonSign>} />
            <Route path='/sign-in' Component={() => <SkeletonSign><Sign title='Log in' to='/sign-up' /></SkeletonSign>} />
            <Route path='/forgot-password' Component={() => <SkeletonSign><ForgotPassword title='Reestablecer contraseña' /></SkeletonSign>} />
            <Route path='/reset-password/:token' Component={() => <SkeletonSign><ForgotPassword title='Nueva contraseña' /></SkeletonSign>} />
            <Route path='/account' element={<Suspense fallback={<section className='grid place-content-center justify-items-center mx-4 md:mx-auto mb-0 w-full'><SkeletonAccount /></section>}><ProtectedRoute><Account /></ProtectedRoute></Suspense>} />
            <Route path='/income' element={<Suspense fallback={<SkeletonIncomeExpense />}><ProtectedRoute permission='viewMovements'><Income /></ProtectedRoute></Suspense>} />
            <Route path='/expense' element={<Suspense fallback={<SkeletonIncomeExpense />}><ProtectedRoute permission='viewMovements'><Expenses /></ProtectedRoute></Suspense>} />
            <Route path='/budgets' element={<Suspense fallback={<SkeletonIncomeExpense />}><ProtectedRoute permission='viewMovements'><Budgets /></ProtectedRoute></Suspense>} />
            <Route path='/savings' element={<Suspense fallback={<SkeletonIncomeExpense />}><ProtectedRoute><Savings /></ProtectedRoute></Suspense>} />
            <Route path='/ai-connections' element={<Suspense fallback={<SkeletonAccount />}><ProtectedRoute><AiConnections /></ProtectedRoute></Suspense>} />
            <Route path='/ai-connections/success' element={<Suspense fallback={<SkeletonAccount />}><ProtectedRoute><AiConnectionSuccess /></ProtectedRoute></Suspense>} />
            <Route path='/ai-connections/consent' element={<Suspense fallback={<SkeletonAccount />}><ProtectedRoute><AiOAuthConsent /></ProtectedRoute></Suspense>} />
            <Route path='/users' element={<ProtectedRoute permission='viewUsers'><Users /></ProtectedRoute>} />
            <Route path='/config' element={<ProtectedRoute permission='viewUsers'><Config /></ProtectedRoute>} />
            <Route path='/dashboard' element={<Suspense fallback={<SkeletonDashboard />}><ProtectedRoute><Dashboard /></ProtectedRoute></Suspense>} />
            <Route path='/' element={<Home />} />
            <Route path='/forbidden' element={<Forbidden />} />
            <Route path='*' element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  )
}
