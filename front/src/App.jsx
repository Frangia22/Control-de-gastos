import { DashIncomes } from './pages/DashIncomes'
import { Dashboard } from './pages/Dashboard'
import { Sidebar } from './partials/Sidebar'

export function App () {
  return (
    <div className='flex'>
      <Sidebar />
      {/* <Dashboard /> */}
      <DashIncomes />
    </div>
  )
}
