import { useCallback, useState } from 'react'
import { SkeletonTable } from '../components/skeletons/SkeletonTable'
import { Table } from '../components/Table'
import { useUser } from '../hooks/useUser'
import { useSearch } from '../hooks/useFIlters'
import debounce from 'just-debounce-it'
import { Modal } from '../components/Modal'
import { Dropdown } from '../components/Input'
import { Button } from '../components/ButtonsTable'
import { validateRequired } from '../helpers/validations'
const headers = [
  { key: 'username', name: 'Username' },
  { key: 'email', name: 'Email' },
  { key: 'Rol.rolName', name: 'Rol' },
  { key: 'status', name: 'Estado' }
]
const typeStatus = [
  { id: 0, name: 'Desactivar' },
  { id: 1, name: 'Activar' }
]
export function Users () {
  const [rows, setRows] = useState(5)
  const { search, setSearch } = useSearch()
  const [status, setStatus] = useState(false)
  const [visible, setVisible] = useState(false)
  const [errors, setErrors] = useState({ status: '', search: '' })
  const { dataRow, getUsers, currentPage, totalPages, loading } = useUser({ rows, search })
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
  const handleStatusChange = (event) => {
    const newStatus = event.target.value
    setStatus(newStatus)
    setErrors({ ...errors, status: validateRequired(newStatus, 'Estado') })
  }
  const handleEdit = (id) => {
    // Buscar el registro a editar por su ID
    /* getDataById(id)
      .then((res) => {
        const { status } = res
        // Precargar los valores del registro en los campos del modal
        setStatus(status)
      }) */
    setVisible(true)
  }
  const clickCloseModal = () => {
    setVisible(false)
    setStatus('')
  }
  const isFormValid = () => {
    return !validateRequired(status) && Object.values(errors).every(error => error === '')
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    if (isFormValid()) {
      const data = {
        status
      }
      /* createData(data)
          .then((res) => {
            if (res) {
              refreshData(rows)
              refreshQuantityAndAmountTotal(2)
              clickCloseModal()
              setShow({ ...show, success: true })
              setMessage('Movimiento creado!!')
            }
          })
          .catch((error) => {
            setShow({ ...show, error: true })
            setMessage(`Error al crear el movimiento ${error.message}`)
          }) */
    } else {
      const newErrors = {
        status: validateRequired(status, 'Estado')
      }
      setErrors(newErrors)
    }
  }
  return (
    <main className='flex flex-col w-full justify-center'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        {loading
          ? <SkeletonTable width='w-3/4' actions headers={[1, 2, 3, 4, 5]} />
          : <Table title='Usuarios' width='w-3/4' actions headers={headers} dataRow={dataRow} onEdit={handleEdit} onPageChange={handlePageChange} onChange={handleRowsChange} value={rows} onSearchChange={handleSearch} searchValue={search} currentPage={currentPage} totalPages={totalPages} />}
        <Modal header='Editar usuario' onClick={clickCloseModal} className={visible ? 'fixed z-40 inset-0 overflow-y-auto bg-slate-950/50' : 'hidden'}>
          <div className='md:w-1/2 mx-auto mt-4'>
            <form className='py-0.5 md:py-2' onSubmit={handleSubmit}>
              <Dropdown options={typeStatus} value={status} error={errors.status} onChange={handleStatusChange} name='status' optionLabel='Estado' />
              <Button disabled={!isFormValid()} type='submit' title='Editar usuario' buttonStyle='rounded-lg bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold my-2 py-1.5 px-3' />
            </form>
          </div>
        </Modal>
      </section>
    </main>
  )
}
