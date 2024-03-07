import { BrowserRouter, Route, Routes } from 'react-router-dom'
// import { DashIncomes } from './pages/DashIncomes'
import { Dashboard } from './pages/Dashboard'
import { Sidebar } from './partials/Sidebar'
import { Suspense, lazy } from 'react'
const DashIncomes = lazy(() => import('./pages/DashIncomes'))

export function App () {
  return (
    <Suspense fallback={<><span className='loader' /><p>Cargando ...</p></>}>
      <BrowserRouter>
        <div className='flex'>
          <Sidebar />
          <Routes>
            <Route path='/income' Component={DashIncomes} />
            <Route path='/' Component={Dashboard} />
          </Routes>
        </div>
      </BrowserRouter>
    </Suspense>
  )
}
