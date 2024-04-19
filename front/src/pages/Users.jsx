import { useCallback, useState } from 'react'
import { SkeletonTable } from '../components/skeletons/SkeletonTable'
import { Table } from '../components/Table'
import { useUser } from '../hooks/useUser'
import { useSearch } from '../hooks/useFIlters'
import debounce from 'just-debounce-it'
import { Popups } from '../components/Popups'
const headers = [
  { key: 'username', name: 'Username' },
  { key: 'email', name: 'Email' },
  { key: 'Rol.rolName', name: 'Rol' },
  { key: 'status', name: 'Estado' }
]
export function Users () {
  const [rows, setRows] = useState(5)
  const { search, setSearch } = useSearch()
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const { dataRow, getUsers, updateUserStatus, currentPage, totalPages, loading } = useUser({ rows, search })
  const debounceSearchData = useCallback(
    debounce((rows, search) => {
      getUsers(rows, search)
    }, 500), []
  )
  const handleSearch = (event) => {
    const newSearch = event.target.value
    debounceSearchData(rows, newSearch)
    setSearch(newSearch)
  }
  const handlePageChange = (newPage) => {
    getUsers(rows, search, newPage)
  }
  const handleRowsChange = (event) => {
    const newRows = event.target.value
    setRows(newRows)
    getUsers(newRows, search)
  }
  const handleStatusUserChange = (id, status) => {
    status === 1
      ? status = 0
      : status = 1
    const data = { status }
    updateUserStatus(id, data)
      .then((res) => {
        if (res) {
          getUsers(rows)
          setShow({ ...show, success: true })
          setMessage(`Usuario ${status === 1 ? 'Activado' : 'Desactivado'} !!`)
        }
      })
      .catch((error) => {
        console.error(error)
        setShow({ ...show, error: true })
        setMessage(`Error al activar/desactivar el usuario ${error.message}`)
      })
  }
  return (
    <main className='flex flex-col w-full justify-center'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        {loading
          ? <SkeletonTable width='w-3/4' actions headers={[1, 2, 3, 4, 5]} />
          : <Table title='Usuarios' width='w-3/4' actions headers={headers} actionsUsers dataRow={dataRow} onChangeStatusUser={handleStatusUserChange} onPageChange={handlePageChange} onChange={handleRowsChange} value={rows} onSearchChange={handleSearch} searchValue={search} currentPage={currentPage} totalPages={totalPages} />}
      </section>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
    </main>
  )
}
