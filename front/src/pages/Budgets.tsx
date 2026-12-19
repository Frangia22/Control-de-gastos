import { TotalVisibility } from '../components/ui/TotalVisibility'
import { useEffect, useState, type FormEvent } from 'react'
import { getAllCategories } from '../services/categories'
import { getBudgetsStatus, createBudget, updateBudget } from '../services/budgets'
import { BudgetProgressBar } from '../components/budgets/BudgetProgressBar'
import { InputText } from '../components/Input'
import { ModalView } from '../components/Modal'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { PageContainer, PageHeader } from '../components/ui/PageLayout'

interface CategoryWithBudget {
  id: number
  name: string
  type: string
  budget?: {
    id: number
    amount: number
    spent: number
    remaining: number
    percentage: number
  }
}

export default function Budgets () {
  const [choosing, setChoosing] = useState(false)
  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState<CategoryWithBudget[]>([])
  const [budgetsStatus, setBudgetsStatus] = useState<Array<Record<string, unknown>>>([])
  const [conversionWarning, setConversionWarning] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formError, setFormError] = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError('')
    setConversionWarning('')
    try {
      const [cats, stats] = await Promise.all([
        getAllCategories(),
        getBudgetsStatus()
      ])
      setCategories(cats)
      const budgets = Array.isArray(stats) ? stats : (stats?.budgets || [])
      setBudgetsStatus(budgets)
      if (stats?.conversionStatus === 'unavailable') {
        setConversionWarning(stats.conversionMessage || 'No se pudieron calcular los gastos convertidos.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los presupuestos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSaveBudget = async (categoryId: number, amount: string, budgetId?: number) => {
    const parsedAmount = parseFloat(amount)
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Ingresá un límite mensual válido mayor a 0.')
      return
    }
    setFormError('')
    try {
      if (budgetId) {
        await updateBudget(budgetId, { amount: parsedAmount })
      } else {
        await createBudget({ idCategory: categoryId, amount: parsedAmount })
      }
      setChoosing(false)
      setEditingId(null)
      await fetchData()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo guardar el presupuesto.')
    }
  }

  const openEditor = (categoryId: number) => {
    setFormError('')
    setEditingId(categoryId)
  }

  const expenseCategories = categories
    .filter((cat) => cat.type === 'expense')
    .map((cat) => ({
      ...cat,
      budget: budgetsStatus.find((b) => b.idCategory === cat.id) as CategoryWithBudget['budget']
    }))

  const withLimit = expenseCategories.filter((item) => item.budget)
  const withoutLimit = expenseCategories.filter((item) => !item.budget)
  const matches = withoutLimit.filter(item => item.name.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es')))
  const openPicker = () => {
    setQuery('')
    setEditingId(null)
    setChoosing(true)
  }
  const hasAnyBudget = withLimit.length > 0

  function renderRow (item: CategoryWithBudget) {
    return (
      <BudgetRow
        key={item.id}
        category={item}
        editing={editingId === item.id}
        formError={editingId === item.id ? formError : ''}
        onEdit={() => openEditor(item.id)}
        onCancel={() => { setEditingId(null); setFormError('') }}
        onSave={handleSaveBudget}
      />
    )
  }

  if (loading) {
    return (
      <PageContainer width='6xl'>
        <LoadingSkeleton lines={8} />
      </PageContainer>
    )
  }

  return (
    <PageContainer width='6xl'>
      <PageHeader
        title='Presupuestos mensuales'
        action={hasAnyBudget && (
          <div className='flex items-center gap-2'>
            <TotalVisibility />
            {withoutLimit.length > 0 && <Button onClick={openPicker}>Agregar presupuesto</Button>}
          </div>
        )}
        description={hasAnyBudget
          ? `Límites del mes, en pesos. ${withLimit.length} con límite · ${withoutLimit.length} sin definir`
          : 'Límites del mes, en pesos.'}
      />

      {conversionWarning && (
        <p className='m-0 rounded-ft-lg border border-ft-border px-3 py-2 text-sm text-ft-text dark:border-ft-border-dark dark:text-ft-text-dark' role='status'>
          {conversionWarning}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={fetchData} />}

      {!error && !hasAnyBudget && expenseCategories.length > 0 && (
        <EmptyState
          title='Definí tu primer presupuesto'
          description='Elegí una categoría y establecé un límite mensual.'
          action={{
            label: 'Definir el primero',
            onClick: openPicker
          }}
        />
      )}

      {!error && expenseCategories.length === 0 && (
        <EmptyState
          title='No hay categorías de gasto'
          description='Creá categorías de tipo egreso para poder definir presupuestos.'
        />
      )}

      {hasAnyBudget && (
        <section className='grid gap-4 md:grid-cols-2' aria-label='Presupuestos activos'>
          {withLimit.map(renderRow)}
        </section>
      )}
      {choosing && (
        <ModalView header='Agregar presupuesto' onClose={() => { setChoosing(false); setEditingId(null) }}>
          {editingId === null && (
            <input type='search' aria-label='Buscar categoría' placeholder='Buscar categoría' className='mb-3 w-full' value={query} onChange={event => setQuery(event.target.value)} />
          )}
          {matches.length === 0 && <p role='status'>No hay categorías que coincidan.</p>}
          {matches.filter(item => editingId === null || item.id === editingId).map(renderRow)}
        </ModalView>
      )}
    </PageContainer>
  )
}

function BudgetRow ({
  category,
  editing,
  formError,
  onEdit,
  onCancel,
  onSave
}: {
  category: CategoryWithBudget
  editing: boolean
  formError: string
  onEdit: () => void
  onCancel: () => void
  onSave: (categoryId: number, amount: string, budgetId?: number) => void
}) {
  const [amount, setAmount] = useState(category.budget ? String(category.budget.amount) : '')
  const headingId = `budget-heading-${category.id}`
  const spent = category.budget?.spent ?? 0
  const limit = category.budget?.amount ?? 0
  const remaining = category.budget?.remaining ?? (limit - spent)
  const isOverBudget = Boolean(category.budget) && remaining < 0
  const hasProgressData = category.budget && category.budget.spent != null

  useEffect(() => {
    if (editing) setAmount(category.budget ? String(category.budget.amount) : '')
  }, [editing, category.budget, category.id])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSave(category.id, amount, category.budget?.id)
  }

  return (
    <div className={category.budget
      ? 'ft-panel rounded-ft-xl border border-[var(--rule)] bg-[var(--paper)] p-5'
      : 'flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] py-2'}>
      <div className='flex items-start justify-between gap-3'>
        <h2 id={headingId} className='m-0 min-w-0 break-words text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
          {category.name}
        </h2>
        {category.budget && (
          <p className={`m-0 shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${isOverBudget ? 'bg-ft-danger/10 text-ft-danger dark:bg-ft-danger-dark/10 dark:text-ft-danger-dark' : 'bg-[var(--mint)] text-ft-primary dark:text-ft-primary-dark'}`}>
            {isOverBudget ? 'Excedido' : 'En rango'}
          </p>
        )}
      </div>

      {category.budget && hasProgressData && (
        <div className='mt-3'>
          <BudgetProgressBar spent={spent} limit={limit} label={category.name} />
        </div>
      )}

      {editing
        ? (
          <form aria-labelledby={headingId} onSubmit={handleSubmit} className='mt-3 w-full space-y-3'>
            <InputText
              type='number'
              label='Límite mensual'
              inputId={`budget-${category.id}`}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder='Ej: 50000'
              error={formError}
              required
            />
            <div className='flex gap-2'>
              <Button type='submit'>Guardar</Button>
              <Button type='button' variant='secondary' onClick={onCancel}>Cancelar</Button>
            </div>
          </form>
          )
        : (
          <Button variant='secondary' className={category.budget ? 'mt-3' : ''} onClick={onEdit}>
            {category.budget ? 'Editar límite' : 'Definir límite'}
          </Button>
          )}
    </div>
  )
}
