import { Table } from '../components/Table'
import { useUser } from '../hooks/useUser'
const headers = [
  { key: 'username', name: 'Username' },
  { key: 'email', name: 'Email' },
  { key: 'Rol.rolName', name: 'Rol' },
  { key: 'status', name: 'Estado' }
]

export function Users () {
  const { dataRow, currentPage, totalPages } = useUser()
  return (
    <main className='flex flex-col w-full justify-center'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        <Table title='Usuarios' width='w-3/4' actions headers={headers} dataRow={dataRow} currentPage={currentPage} totalPages={totalPages} />
      </section>
    </main>
  )
}
