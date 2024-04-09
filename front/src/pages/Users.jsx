import { Button } from '../components/ButtonsTable'
import { Dropdown } from '../components/Input'
import { Table } from '../components/Table'
import { useRolAndPermissions } from '../hooks/useRolAndPermissions'
import { useUser } from '../hooks/useUser'
const headers = [
  { key: 'username', name: 'Username' },
  { key: 'email', name: 'Email' },
  { key: 'Rol.rolName', name: 'Rol' },
  { key: 'status', name: 'Estado' }
]
const headersRol = [
  { key: 'rolName', name: 'Rol' },
  { key: '[0].Permissions.name', name: 'Permisos' }
]
const options = [
  { id: 1, name: 'viewMovements' },
  { id: 2, name: 'getMovements' }
]

export function Users () {
  const { dataRols } = useRolAndPermissions()
  const { dataRow } = useUser()
  return (
    <main className='flex flex-col w-full justify-center'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        <div className='w-full md:w-1/4 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4'>
          <h1 className='text-center text-xl mb-0 mt-8 md:mt-2 py-2'>Asignar permiso</h1>
          <form className='px-2'>
            <Dropdown optionLabel='Rol' options={options} />
            <Dropdown optionLabel='Permiso' options={options} />
            <Button title='Asignar' type='submit' buttonStyle='rounded-full bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold my-2 py-1.5 px-3' />
          </form>
        </div>
        <Table title='Roles y permisos' width='w-1/4' headers={headersRol} dataRow={dataRols} />
      </section>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        <Table title='Usuarios' width='w-3/4' headers={headers} dataRow={dataRow} />
      </section>
    </main>
  )
}
