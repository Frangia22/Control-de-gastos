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
  const [dialogError, setDialogError] = useState('')
  const [detailCurrency, setDetailCurrency] = useState('ARS')
  const [highlightedIds, setHighlightedIds] = useState<number[]>([])
  const previousIdsRef = useRef<Set<number> | null>(null)

  const {
    refreshQuantityAndAmountTotal,
    quantityTotal,
    amountTotal,
    payments,
    loadingCard,
    totalsError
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

  const { dataRow, totalPages, currentPage, loading, error: loadError, refreshData } = useMovements()
  const { getDataById, createData, updateData, deleteData } = useApi()

  const lastWayToPayKey = `ft.lastWayToPay.${movementType}`
  const defaultWayToPay = () => {
    if (payments.length === 0) return ''
    const remembered = window.localStorage.getItem(lastWayToPayKey)
    const match = payments.find((payment) => String(payment.id) === remembered)
    return (match ?? payments[0]).id
  }

  useEffect(() => {
    if (payments.length > 0 && waytopay === '') {
      setWaytopay(defaultWayToPay())
    }
  }, [payments, waytopay])

  // A new row is the one whose id was not on screen before the save; highlight it briefly.
  useEffect(() => {
    if (loading || !previousIdsRef.current) return
    const before = previousIdsRef.current
    previousIdsRef.current = null
    const fresh = dataRow.map((row: { id: number }) => Number(row.id)).filter((id: number) => !before.has(id))
    if (fresh.length > 0) setHighlightedIds(fresh)
  }, [dataRow, loading])

  useEffect(() => {
    if (highlightedIds.length === 0) return
    const timer = setTimeout(() => setHighlightedIds([]), 4000)
    return () => clearTimeout(timer)
  }, [highlightedIds])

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
    setWaytopay(defaultWayToPay())
    setStatus('Pagado')
    setReference('')
    setCategory('')
    resetCurrency('ARS')
    setShowMoreOptions(false)
  }

  const clickCloseModal = () => {
    setDialogError('')
    setVisible(false)
    setTypeForm({ edit: false, id: null })
    resetForm()
    setErrors(emptyErrors())
  }

  const handleEdit = (id: number) => {
    setDialogError('')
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
        setDialogError(`No se pudo eliminar el movimiento: ${error.message}`)
        setShow({ error: true, success: false })
        setMessage(`No se pudo eliminar el movimiento: ${error.message}`)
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
            window.localStorage.setItem(lastWayToPayKey, String(waytopay))
            if (typeForm.edit && typeForm.id != null) {
              setHighlightedIds([typeForm.id])
            } else {
              previousIdsRef.current = new Set(dataRow.map((row: { id: number }) => Number(row.id)))
            }
            refreshData(rows, search)
            refreshQuantityAndAmountTotal(config.movementTypeId)
            clickCloseModal()
            setShow({ error: false, success: true })
            setMessage(typeForm.edit ? 'Movimiento actualizado.' : 'Movimiento creado.')
          }
        })
        .catch((error: Error) => {
          setDialogError(`No se pudo guardar el movimiento: ${error.message}`)
          setShow({ error: true, success: false })
          setMessage(`No se pudo guardar el movimiento: ${error.message}`)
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
    setDialogError('')
    setDetailCurrency(String(item.currencyCode ?? 'ARS'))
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

  const handleRetryTotals = () => {
    refreshQuantityAndAmountTotal(config.movementTypeId)
  }

  const permissions = String(user?.permissions ?? '')
  const canCreate = permissions.includes('createMovement')
  const canEdit = permissions.includes('updateMovement')

  return {
    config,
    amountTotal,
    quantityTotal,
    loadingCard,
    totalsError,
    dataRow,
    totalPages,
    currentPage,
    loading,
    listError: listError || loadError || '',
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
    handleRetryTotals,
    handleClearSearch,
    dialogError,
    setDialogError,
    detailCurrency,
    highlightedIds,
    isFormValid
  }
}
