import { Table } from '../components/Table'
const headers = [
  { key: 'username', name: 'Username' },
  { key: 'email', name: 'Email' },
  { key: 'rolName', name: 'Rol' },
  { key: 'status', name: 'Estado' }
]
const headersRol = [
  { key: 'rolName', name: 'Rol' },
  { key: 'permissions', name: 'Permisos' }
]
const dataRow = [
  { username: 'Lupin22', email: 'lupin22@gmail.com', rolName: 'Cliente', status: 'Pagado' }
]
const dataRowRol = [
  { rolName: 'Cliente', permissions: 'viewMovements, createMovements' }
]

export function Users () {
  return (
    <main className='flex flex-col w-full'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        <Table title='Usuarios' width='w-1/2' headers={headers} dataRow={dataRow} />
        <Table title='Roles y permisos' width='w-1/4' headers={headersRol} dataRow={dataRowRol} />
      </section>
    </main>
  )
}
