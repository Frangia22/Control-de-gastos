import { SkeletonTable } from '../components/skeletons/SkeletonTable'
import { Table } from '../components/Table'
import { useUser } from '../hooks/useUser'
const headers = [
  { key: 'username', name: 'Username' },
  { key: 'email', name: 'Email' },
  { key: 'Rol.rolName', name: 'Rol' },
  { key: 'status', name: 'Estado' }
]

export function Users () {
  const { dataRow, currentPage, totalPages, loading } = useUser()
  return (
    <main className='flex flex-col w-full justify-center'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        {loading
          ? <SkeletonTable width='w-3/4' actions headers={[1, 2, 3, 4, 5]} />
          : <Table title='Usuarios' width='w-3/4' actions headers={headers} dataRow={dataRow} currentPage={currentPage} totalPages={totalPages} />}
      </section>
    </main>
  )
}
