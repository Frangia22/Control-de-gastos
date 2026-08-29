import { useCallback, useContext, useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { Card } from '../components/Card'
import { Table } from '../components/Table'
import { Calendar, Dropdown, InputText } from '../components/Input'
import { Modal, ModalView } from '../components/Modal'
import { useMovements, useMovementsTotalAndQuantity } from '../hooks/useMovements'
import { Popups } from '../components/Popups'
import { validateIsNumber, validateMaxLength, validateMinLength, validateRequired } from '../helpers/validations'
import { useApi } from '../hooks/useApi'
import debounce from 'just-debounce-it'
import { useSearch } from '../hooks/useFilters'
import { ListMovements } from '../components/ListMovements'
import { IncomesIcon } from '../partials/Icons'
import { AuthContext } from '../context/useAuth'
import { useCategories } from '../hooks/useCategories'
import { useCurrencySelector } from '../hooks/useCurrencySelector'
import { CurrencySelector, CurrencyChangeConfirm } from '../components/CurrencySelector'
const headersIncome = [
  { key: 'detail', name: 'Detalles' },
  { key: 'date', name: 'Fecha' },
  { key: 'amount', name: 'Monto' },
  { key: 'currencyCode', name: 'Moneda' },
  { key: 'WayToPay.name', name: 'Forma de pago' }
]
export default function DashIncomes () {
  const [idMovement, setId] = useState('')
  const [amount, setAmount] = useState('')
  const [detail, setDetail] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [waytopay, setWaytopay] = useState('')
  const [reference, setReference] = useState('')
  const [category, setCategory] = useState('')
  const [rows, setRows] = useState(5)
  const { search, setSearch } = useSearch()
  const [errors, setErrors] = useState({ amount: '', date: '', detail: '', waytopay: '', reference: '', search: '', category: '' })
  const { categories } = useCategories()
  const incomeCategories = categories.filter(cat => cat.type === 'income')
  const [visible, setVisible] = useState(false)
  const [visibleDetail, setVisibleDetail] = useState(false)
  const [showMoreOptions, setShowMoreOptions] = useState(false)
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const [typeForm, setTypeForm] = useState({ edit: false, id: '' })
  const { refreshQuantityAndAmountTotal, quantityTotal, amountTotal, payments, loadingCard } = useMovementsTotalAndQuantity(1)
  const {
    currencies,
    currencyCode,
    setCurrencyCode,
    resetCurrency,
    showCurrencyConfirm,
    confirmCurrencyChange,
    cancelCurrencyChange
  } = useCurrencySelector()

  // Set default waytopay when payments are loaded
  if (payments.length > 0 && waytopay === '') {
    setWaytopay(payments[0].id)
  }
  const { dataRow, totalPages, currentPage, loading, refreshData } = useMovements({ rows, search })
  const { getDataById, createData, updateData, deleteData } = useApi()
  const { user } = useContext(AuthContext)
  // Debounce lo aplico antes, ya que si que si lo hago directamente en el handleSearch no podria ver lo que escribo en el input
  const debounceSearchData = useCallback(
    debounce((rows, search) => {
      refreshData(rows, search)
    }, 500), []
  )
  const handleSearch = (event) => {
    const newSearch = event.target.value
    // refreshData(rows, newSearch)
    debounceSearchData(rows, newSearch)
    setSearch(newSearch)
  }
  const handlePageChange = (newPage) => {
    refreshData(rows, search, newPage)
  }
  const handleAmountChange = (event) => {
    const newAmount = event.target.value
    setAmount(newAmount)
    setErrors({ ...errors, amount: (validateRequired(newAmount, 'Monto') || validateIsNumber(newAmount, 'Monto')) })
  }
  const handleDetailChange = (event) => {
    const newDetail = event.target.value
    setDetail(newDetail)
    setErrors({ ...errors, detail: (validateRequired(newDetail, 'Detalle') || validateMinLength(newDetail, 3, 'Detalle') || validateMaxLength(newDetail, 30, 'Detalle')) })
  }
  const handleDateChange = (event) => {
    const newDate = event.target.value
    setDate(newDate)
    setErrors({ ...errors, date: validateRequired(newDate, 'Fecha') })
  }
  const handleWayToPayChange = (event) => {
    const newWayToPay = event.target.value
    setWaytopay(newWayToPay)
    setErrors({ ...errors, waytopay: validateRequired(newWayToPay, 'Forma de pago') })
  }
  const handleReferenceChange = (event) => {
    const newReference = event.target.value
    setReference(newReference)
  }
  const handleCategoryChange = (event) => {
    const newCategory = event.target.value
    setCategory(newCategory)

    // Auto-fill detail with category name
    const selectedCategory = categories.find(cat => cat.id === Number(newCategory))
    if (selectedCategory) {
      setDetail(selectedCategory.name)
      setErrors({
        ...errors,
        category: validateRequired(newCategory, 'Categoría'),
        detail: (validateRequired(selectedCategory.name, 'Detalle') || validateMinLength(selectedCategory.name, 3, 'Detalle') || validateMaxLength(selectedCategory.name, 30, 'Detalle'))
      })
    } else {
      setErrors({ ...errors, category: validateRequired(newCategory, 'Categoría') })
    }
  }
  const handleRowsChange = (event) => {
    const newRows = event.target.value
    setRows(newRows)
    refreshData(newRows, search)
  }
  const handleEdit = (id) => {
    setVisibleDetail(false)
    // Buscar el registro a editar por su ID
    getDataById(id)
      .then((res) => {
        const { amount, WayToPay, date, detail, reference, Category, currencyCode: loadedCurrency } = res
        setAmount(amount)
        resetCurrency(loadedCurrency || 'ARS')
        setDetail(detail)
        setDate(date.slice(0, 10))
        setWaytopay(WayToPay.id)
        setReference(reference)
        setCategory(Category.id)
      })
    setTypeForm({ edit: true, id })
    setVisible(true)
  }
  const handleDelete = (id) => {
    deleteData(id)
      .then((res) => {
        if (res) {
          refreshData(rows)
          refreshQuantityAndAmountTotal(1)
          setShow({ ...show, success: true })
          setMessage('Movimiento eliminado!!')
          setVisibleDetail(false)
        }
      })
      .catch((error) => {
        setShow({ ...show, error: true })
        setMessage(`Error al eliminar el movimiento ${error.message}`)
      })
  }
  const isFormValid = () => {
    return !validateRequired(amount) && !validateIsNumber(amount) && !validateRequired(detail) && !validateMinLength(detail) && !validateMaxLength(detail) && !validateRequired(date) && !validateRequired(waytopay) && Object.values(errors).every(error => error === '')
  }
  const resetForm = () => {
    setAmount('')
    setDate(new Date().toISOString().split('T')[0])
    setDetail('')
    setWaytopay(payments.length > 0 ? payments[0].id : '')
    setReference('')
    setCategory('')
    resetCurrency('ARS')
    setShowMoreOptions(false)
  }
  const clickCloseModal = () => {
    setVisible(false)
    setTypeForm({ edit: false, id: null })
    resetForm()
    setErrors({ amount: '', date: '', detail: '', waytopay: '', reference: '', category: '' })
  }
  const handleSubmit = (event) => {
    event.preventDefault()
    // Realizar validación final antes de enviar los datos
    if (isFormValid()) {
      const data = {
        amount,
        detail,
        date,
        idWayToPay: waytopay,
        reference,
        idUser: window.localStorage.getItem('idUser'),
        idMovementType: 1,
        idCategory: category,
        status: null,
        currencyCode
      }
      if (typeForm.edit === false) {
        createData(data)
          .then((res) => {
            if (res) {
              refreshData(rows)
              refreshQuantityAndAmountTotal(1)
              clickCloseModal()
              setShow({ ...show, success: true })
              setMessage('Movimiento creado!!')
            }
          })
          .catch((error) => {
            setShow({ ...show, error: true })
            setMessage(`Error al crear el movimiento ${error.message}`)
          })
      } else {
        updateData(typeForm.id, data)
          .then((res) => {
            if (res) {
              refreshData(rows)
              refreshQuantityAndAmountTotal(1)
              clickCloseModal()
              setShow({ ...show, success: true })
              setMessage('Movimiento actualizado!!')
            }
          })
          .catch((error) => {
            setShow({ ...show, error: true })
            setMessage(`Error al actualizar el movimiento ${error.message}`)
          })
      }
    } else {
      const newErrors = {
        amount: (validateRequired(amount, 'Monto'), validateIsNumber(amount, 'Monto')),
        detail: (validateRequired(detail, 'Detalle'), validateMinLength(detail, 3, 'Detalle'), validateMaxLength(detail, 100, 'Detalle')),
        date: validateRequired(date, 'Fecha'),
        waytopay: validateRequired(waytopay, 'Forma de pago')
      }
      setErrors(newErrors)
    }
  }
  const handleViewDetail = (item) => {
    const { id, amount, detail, date, 'WayToPay.name': wayToPayName } = item
    setVisibleDetail(true)
    setId(id)
    setAmount(amount)
    setDate(date)
    setDetail(detail)
    setWaytopay(wayToPayName)
  }
  const handleClose = (event) => {
    // Verificar si el clic se realizó en el área opaca del modal
    (event.target.classList.contains('fixed')) && setVisibleDetail(false)
  }
  return (
    <main className='flex flex-col w-full'>
      <section className='flex flex-col lg:flex-row items-center justify-between lg:h-full lg:w-3/4 mx-4 lg:mx-auto lg:my-2 gap-[25px]'>
        <Card loading={loadingCard} title='Total en pesos' amount={amountTotal} />
        <Card loading={loadingCard} title='Total ingresos' quanty={quantityTotal} />
      </section>
      <section className='lg:flex lg:w-3/4 mx-4 lg:mx-auto my-2'>
        {user.permissions.includes('createMovement') ? <Button onClick={() => setVisible(true)} title='Agregar ingreso' buttonStyle='rounded-lg bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold w-44 py-1 px-6 my-2' /> : ''}
        <Modal header={typeForm.edit ? 'Editar ingreso' : 'Agregar ingreso'} onClick={clickCloseModal} className={visible ? 'fixed z-40 inset-0 overflow-y-auto bg-slate-950/50' : 'hidden'}>
          <div className='md:w-1/2 mx-auto mt-4 mb-[80px] md:mb-0'>
            <form className='py-0.5 md:py-2' onSubmit={handleSubmit}>
              <InputText type='number' label='Monto' placeholder='1000' error={errors.amount} onChange={handleAmountChange} value={amount} inputId='amount' />
              <CurrencySelector
                currencies={currencies}
                value={currencyCode}
                onChange={(event) => setCurrencyCode(event.target.value)}
              />
              <Dropdown options={incomeCategories} error={errors.category} value={category} onChange={handleCategoryChange} name='category' optionLabel='Categoría' />
              <InputText label='Detalles' placeholder='Sueldo' error={errors.detail} inputId='detail' value={detail} onChange={handleDetailChange} />
              <Calendar label='Fecha' value={date} error={errors.date} onChange={handleDateChange} name='date' placeholder='21-02-2024' />
              <Dropdown options={payments} error={errors.waytopay} value={waytopay} onChange={handleWayToPayChange} name='wayToPay' optionLabel='Forma de pago' />

              <button type='button' onClick={() => setShowMoreOptions(!showMoreOptions)} className='text-sm bg-transparent border-none focus:ring-0 hover:underline mb-4'>
                {showMoreOptions ? 'Ocultar opciones adicionales' : 'Mostrar opciones adicionales'}
              </button>

              {showMoreOptions && (
                <InputText label='Referencia' placeholder='Cuenta X' inputId='reference' value={reference} onChange={handleReferenceChange} />
              )}
              <Button disabled={!isFormValid()} type='submit' title={typeForm.edit ? 'Editar ingreso' : 'Agregar ingreso'} buttonStyle='rounded-lg bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold my-2 py-1.5 px-3' />
            </form>
          </div>
        </Modal>
        <CurrencyChangeConfirm
          visible={showCurrencyConfirm}
          onConfirm={confirmCurrencyChange}
          onCancel={cancelCurrencyChange}
        />
      </section>
      <section className='hidden lg:flex lg:flex-row justify-around w-full'>
        <Table title='Ingresos' width='w-3/4' actions={user.permissions.includes('updateMovement') ?? true} onChange={handleRowsChange} onSearchChange={handleSearch} searchValue={search} onDelete={handleDelete} onEdit={handleEdit} value={rows} headers={headersIncome} dataRow={dataRow} currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} loading={loading} />
      </section>
      <section className='flex flex-col gap-4 lg:hidden'>
        <ListMovements title='Ingresos' dataRow={dataRow} actions icon={<IncomesIcon />} bgIcon='bg-green-500/70 dark:bg-green-700/90' onViewDetail={handleViewDetail} onSearchChange={handleSearch} searchValue={search} />
        <ModalView header='Operación' onClose={() => setVisibleDetail(false)} onClick={handleClose} className={visibleDetail ? 'fixed z-40 inset-0 w-full overflow-y-auto bg-slate-950/50' : 'hidden'}>
          <div className='flex flex-col'>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Monto:<span className='font-bold'> $ {amount}</span></p>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Detalle:<span className='font-bold'> {detail}</span></p>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Fecha:<span className='font-bold'> {date.slice(0, 10)}</span></p>
            <p className='text-xl text-slate-950 dark:text-slate-50 my-2'>Forma de pago:<span className='font-bold'> {waytopay}</span></p>
            {user.permissions.includes('updateMovement') &&
              <div className='flex gap-4 justify-evenly text-xl text-slate-950 dark:text-slate-100 mb-[50px] my-1'>
                <Button buttonStyle='transition duration-500 ease-in-out transform hover:shadow-lg rounded-lg bg-green-500/90 border-green-600/95 hover:border-none text-slate-900 hover:text-stone-950 font-medium hover:font-bold py-1' onClick={() => handleEdit(idMovement)} title='Editar' />
                <Button buttonStyle='transition duration-500 ease-in-out transform hover:shadow-lg rounded-lg bg-red-400 border-red-600/95 hover:border-none text-slate-900 hover:text-stone-950 font-medium hover:font-bold' onClick={() => handleDelete(idMovement)} title='Eliminar' />
              </div>}
          </div>
        </ModalView>
      </section>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
      <div className='h-20 lg:hidden' />
    </main>
  )
}
