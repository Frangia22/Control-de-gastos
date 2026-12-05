import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import debounce from 'just-debounce-it'
import { AuthContext } from '../context/useAuth'
import { validateIsNumber, validateMaxLength, validateMinLength, validateRequired } from '../helpers/validations'
import { useApi } from '../hooks/useApi'
import { useCategories } from '../hooks/useCategories'
import { useCurrencySelector } from '../hooks/useCurrencySelector'
import { useSearch } from '../hooks/useFilters'
import { useMovements, useMovementsTotalAndQuantity } from '../hooks/useMovements'
import type { MovementFormErrors } from '../components/movements/MovementForm'
import { movementPageConfig, type MovementType } from '../components/movements/movementConfig'

const emptyErrors = (): MovementFormErrors => ({
  amount: '',
  detail: '',
  date: '',
  waytopay: '',
  status: '',
  reference: '',
  category: ''
})

export function useMovementPage (movementType: MovementType) {
  const config = movementPageConfig[movementType]
  const { user } = useContext(AuthContext)
  const { categories } = useCategories()
  const filteredCategories = useMemo(
    () => categories.filter((cat) => cat.type === config.categoryFilter),
    [categories, config.categoryFilter]
  )

  const [idMovement, setId] = useState<number | ''>('')
  const [amount, setAmount] = useState('')
  const [detail, setDetail] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [waytopay, setWaytopay] = useState<string | number>('')
  const [status, setStatus] = useState('Pagado')
  const [reference, setReference] = useState('')
  const [category, setCategory] = useState<string | number>('')
  const [rows, setRows] = useState(5)
  const { search, setSearch } = useSearch()
  const [errors, setErrors] = useState<MovementFormErrors>(emptyErrors())
  const [visible, setVisible] = useState(false)
  const [visibleDetail, setVisibleDetail] = useState(false)
  const [showMoreOptions, setShowMoreOptions] = useState(false)
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const [typeForm, setTypeForm] = useState<{ edit: boolean; id: number | null }>({ edit: false, id: null })
  const [listError, setListError] = useState('')

  const {
    refreshQuantityAndAmountTotal,
    quantityTotal,
    amountTotal,
    payments,
    loadingCard
  } = useMovementsTotalAndQuantity(config.movementTypeId)

  const {
    currencies,
    currencyCode,
    setCurrencyCode,
    resetCurrency,
    showCurrencyConfirm,
    confirmCurrencyChange,
    cancelCurrencyChange
  } = useCurrencySelector()

  const { dataRow, totalPages, currentPage, loading, refreshData } = useMovements()
  const { getDataById, createData, updateData, deleteData } = useApi()

  useEffect(() => {
    if (payments.length > 0 && waytopay === '') {
      setWaytopay(payments[0].id)
    }
  }, [payments, waytopay])

  // `refreshData` is a new function on every render; keep the debounced wrapper stable
  // (otherwise every keystroke gets its own timer) and let it call the latest one.
  const refreshDataRef = useRef(refreshData)
  refreshDataRef.current = refreshData
  const debounceSearchData = useMemo(
    () => debounce((nextRows: number, nextSearch: string) => {
      refreshDataRef.current(nextRows, nextSearch)
    }, 500),
    []
  )
  useEffect(() => () => debounceSearchData.cancel?.(), [debounceSearchData])

  const validateDetail = (value: string) => {
    if (movementType === 'income') {
      return validateRequired(value, 'Detalle') ||
        validateMinLength(value, 3, 'Detalle') ||
        validateMaxLength(value, 30, 'Detalle')
    }
    return validateRequired(value, 'Detalle')
  }

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newSearch = event.target.value
    debounceSearchData(rows, newSearch)
    setSearch(newSearch)
  }

  const handleClearSearch = () => {
    debounceSearchData.cancel?.()
    setSearch('')
    refreshData(rows, '')
  }

  const handlePageChange = (newPage: number) => {
    refreshData(rows, search, newPage)
  }

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newAmount = event.target.value
    setAmount(newAmount)
    setErrors((prev) => ({
      ...prev,
      amount: validateRequired(newAmount, 'Monto') || validateIsNumber(newAmount, 'Monto')
    }))
  }

  const handleDetailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newDetail = event.target.value
    setDetail(newDetail)
    setErrors((prev) => ({ ...prev, detail: validateDetail(newDetail) }))
  }

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = event.target.value
    setDate(newDate)
    setErrors((prev) => ({ ...prev, date: validateRequired(newDate, 'Fecha') }))
  }

  const handleWayToPayChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newWayToPay = event.target.value
    setWaytopay(newWayToPay)
    setErrors((prev) => ({ ...prev, waytopay: validateRequired(newWayToPay, 'Forma de pago') }))
  }

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = event.target.value
    setStatus(newStatus)
    setErrors((prev) => ({ ...prev, status: validateRequired(newStatus, 'Estado') }))
  }

  const handleReferenceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setReference(event.target.value)
  }

  const handleCategoryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newCategory = event.target.value
    setCategory(newCategory)
    const selectedCategory = categories.find((cat) => cat.id === Number(newCategory))
    if (selectedCategory) {
      setDetail(selectedCategory.name)
      setErrors((prev) => ({
        ...prev,
        category: validateRequired(newCategory, 'Categoría'),
        detail: validateDetail(selectedCategory.name)
      }))
    } else {
      setErrors((prev) => ({ ...prev, category: validateRequired(newCategory, 'Categoría') }))
    }
  }

  const handleRowsChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newRows = Number(event.target.value)
    setRows(newRows)
    refreshData(newRows, search)
  }

  const resetForm = () => {
    setAmount('')
    setDate(new Date().toISOString().split('T')[0])
    setDetail('')
    setWaytopay(payments.length > 0 ? payments[0].id : '')
    setStatus('Pagado')
    setReference('')
    setCategory('')
    resetCurrency('ARS')
    setShowMoreOptions(false)
  }

  const clickCloseModal = () => {
    setVisible(false)
    setTypeForm({ edit: false, id: null })
    resetForm()
    setErrors(emptyErrors())
  }

  const handleEdit = (id: number) => {
    setVisibleDetail(false)
    getDataById(id)
      .then((res) => {
        const { amount: loadedAmount, WayToPay, date: loadedDate, detail: loadedDetail, reference: loadedReference, status: loadedStatus, Category, currencyCode: loadedCurrency } = res
        setAmount(String(loadedAmount))
        resetCurrency(loadedCurrency || 'ARS')
        setDetail(loadedDetail)
        setDate(String(loadedDate).slice(0, 10))
        setWaytopay(WayToPay.id)
        if (config.showStatus) setStatus(loadedStatus)
        setReference(loadedReference || '')
        setCategory(Category.id)
      })
      .catch(() => {
        setListError('No se pudo cargar el movimiento para editar.')
      })
    setTypeForm({ edit: true, id })
    setVisible(true)
  }

  const handleDelete = (id: number) => {
    deleteData(id)
      .then((res) => {
        if (res) {
          refreshData(rows, search)
          refreshQuantityAndAmountTotal(config.movementTypeId)
          setShow({ error: false, success: true })
          setMessage('Movimiento eliminado.')
          setVisibleDetail(false)
        }
      })
      .catch((error: Error) => {
        setListError(`Error al eliminar el movimiento: ${error.message}`)
        setShow({ error: true, success: false })
        setMessage(`Error al eliminar el movimiento: ${error.message}`)
      })
  }

  const isFormValid = () => {
    const baseValid = !validateRequired(amount) &&
      !validateIsNumber(amount) &&
      !validateDetail(detail) &&
      !validateRequired(date) &&
      !validateRequired(String(waytopay)) &&
      Object.values(errors).every((error) => error === '')

    if (config.showStatus) {
      return baseValid && !validateRequired(status)
    }
    return baseValid
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (isFormValid()) {
      const data = {
        amount,
        detail,
        date,
        idWayToPay: waytopay,
        reference,
        idUser: window.localStorage.getItem('idUser'),
        idMovementType: config.movementTypeId,
        idCategory: category,
        status: config.showStatus ? status : null,
        currencyCode
      }
      const savePromise = typeForm.edit && typeForm.id != null
        ? updateData(typeForm.id, data)
        : createData(data)

      savePromise
        .then((res) => {
          if (res) {
            refreshData(rows, search)
            refreshQuantityAndAmountTotal(config.movementTypeId)
            clickCloseModal()
            setShow({ error: false, success: true })
            setMessage(typeForm.edit ? 'Movimiento actualizado.' : 'Movimiento creado.')
          }
        })
        .catch((error: Error) => {
          setListError(`Error al guardar el movimiento: ${error.message}`)
          setShow({ error: true, success: false })
          setMessage(`Error al guardar el movimiento: ${error.message}`)
        })
    } else {
      setErrors({
        amount: validateRequired(amount, 'Monto') || validateIsNumber(amount, 'Monto'),
        detail: validateDetail(detail),
        date: validateRequired(date, 'Fecha'),
        waytopay: validateRequired(String(waytopay), 'Forma de pago'),
        status: config.showStatus ? validateRequired(status, 'Estado') : '',
        reference: '',
        category: validateRequired(String(category), 'Categoría')
      })
    }
  }

  const handleViewDetail = (item: Record<string, unknown>) => {
    setVisibleDetail(true)
    setId(Number(item.id))
    setAmount(String(item.amount ?? ''))
    setDate(String(item.date ?? ''))
    setDetail(String(item.detail ?? ''))
    setWaytopay(String(item['WayToPay.name'] ?? ''))
    if (config.showStatus) setStatus(String(item.status ?? ''))
  }

  const handleRetry = () => {
    setListError('')
    refreshData(rows, search, currentPage)
  }

  const permissions = String(user?.permissions ?? '')
  const canCreate = permissions.includes('createMovement')
  const canEdit = permissions.includes('updateMovement')

  return {
    config,
    amountTotal,
    quantityTotal,
    loadingCard,
    dataRow,
    totalPages,
    currentPage,
    loading,
    listError,
    setListError,
    visible,
    setVisible,
    visibleDetail,
    setVisibleDetail,
    show,
    setShow,
    message,
    amount,
    detail,
    date,
    waytopay,
    status,
    reference,
    category,
    showMoreOptions,
    setShowMoreOptions,
    errors,
    filteredCategories,
    payments,
    currencies,
    currencyCode,
    setCurrencyCode,
    showCurrencyConfirm,
    confirmCurrencyChange,
    cancelCurrencyChange,
    search,
    rows,
    typeForm,
    idMovement,
    canCreate,
    canEdit,
    handleSearch,
    handlePageChange,
    handleRowsChange,
    handleAmountChange,
    handleDetailChange,
    handleDateChange,
    handleWayToPayChange,
    handleStatusChange,
    handleReferenceChange,
    handleCategoryChange,
    clickCloseModal,
    handleSubmit,
    handleEdit,
    handleDelete,
    handleViewDetail,
    handleRetry,
    handleClearSearch,
    isFormValid
  }
}
