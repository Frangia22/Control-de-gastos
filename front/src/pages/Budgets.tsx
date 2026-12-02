import { useEffect, useState, type FormEvent } from 'react'
import { getAllCategories } from '../services/categories'
import { getBudgetsStatus, createBudget, updateBudget } from '../services/budgets'
import { BudgetProgressBar } from '../components/budgets/BudgetProgressBar'
import { InputText } from '../components/Input'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'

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
  const ordered = [...withLimit, ...withoutLimit]
  const hasAnyBudget = withLimit.length > 0

  if (loading) {
    return (
      <div className='mx-auto w-full max-w-3xl'>
        <LoadingSkeleton lines={8} />
      </div>
    )
  }

  return (
    <div className='mx-auto w-full max-w-3xl space-y-6'>
      <header>
        <h1 className='m-0 text-2xl font-semibold tracking-tight text-ft-text dark:text-ft-text-dark'>
          Presupuestos mensuales
        </h1>
        <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Límites del mes, en pesos.
        </p>
        {hasAnyBudget && (
          <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            {withLimit.length} con límite · {withoutLimit.length} sin definir
          </p>
        )}
      </header>

      {conversionWarning && (
        <p className='m-0 rounded-ft-lg border border-ft-border px-3 py-2 text-sm text-ft-text dark:border-ft-border-dark dark:text-ft-text-dark' role='status'>
          {conversionWarning}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={fetchData} />}

      {!error && !hasAnyBudget && ordered.length > 0 && (
        <EmptyState
          title='Definí tu primer presupuesto'
          description='Elegí una categoría y establecé un límite mensual.'
          action={{
            label: 'Definir el primero',
            onClick: () => openEditor(ordered[0].id)
          }}
        />
      )}

      {!error && ordered.length === 0 && (
        <EmptyState
          title='No hay categorías de gasto'
          description='Creá categorías de tipo egreso para poder definir presupuestos.'
        />
      )}

      {ordered.length > 0 && (
        <section className='divide-y divide-ft-border overflow-hidden rounded-ft-xl border border-ft-border bg-ft-surface dark:divide-ft-border-dark dark:border-ft-border-dark dark:bg-ft-surface-dark'>
          {ordered.map((item) => (
            <BudgetRow
              key={item.id}
              category={item}
              editing={editingId === item.id}
              formError={editingId === item.id ? formError : ''}
              onEdit={() => openEditor(item.id)}
              onCancel={() => {
                setEditingId(null)
                setFormError('')
              }}
              onSave={handleSaveBudget}
            />
          ))}
        </section>
      )}
    </div>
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
    <div className='px-4 py-4'>
      <div className='flex items-start justify-between gap-3'>
        <h2 id={headingId} className='m-0 text-base font-semibold text-ft-text dark:text-ft-text-dark'>
          {category.name}
        </h2>
        {category.budget && (
          <p className={`m-0 text-sm font-medium ${isOverBudget ? 'text-ft-danger dark:text-ft-danger-dark' : 'text-ft-text dark:text-ft-text-dark'}`}>
            {isOverBudget ? 'Excedido' : 'En rango'}
          </p>
        )}
      </div>

      {category.budget && hasProgressData && (
        <div className='mt-3'>
          <BudgetProgressBar spent={spent} limit={limit} label={category.name} />
        </div>
      )}

      {!category.budget && !editing && (
        <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Sin límite</p>
      )}

      {editing
        ? (
          <form aria-labelledby={headingId} onSubmit={handleSubmit} className='mt-3 max-w-sm space-y-3'>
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
          <Button variant='secondary' className='mt-3' onClick={onEdit}>
            {category.budget ? 'Editar límite' : 'Definir límite'}
          </Button>
          )}
    </div>
  )
}
