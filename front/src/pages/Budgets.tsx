import { useEffect, useState, type FormEvent } from 'react'
import { getAllCategories } from '../services/categories'
import { getBudgetsStatus, createBudget, updateBudget } from '../services/budgets'
import { BudgetProgressBar } from '../components/budgets/BudgetProgressBar'
import { InputText } from '../components/Input'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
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
      setError('Ingresá un límite mensual válido mayor a 0.')
      return
    }
    setError('')
    try {
      if (budgetId) {
        await updateBudget(budgetId, { amount: parsedAmount })
      } else {
        await createBudget({ idCategory: categoryId, amount: parsedAmount })
      }
      await fetchData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el presupuesto.')
    }
  }

  const mergedData = categories
    .filter((cat) => cat.type === 'expense')
    .map((cat) => ({
      ...cat,
      budget: budgetsStatus.find((b) => b.idCategory === cat.id) as CategoryWithBudget['budget']
    }))

  const hasAnyBudget = mergedData.some((item) => item.budget)

  if (loading) {
    return (
      <div className='mx-auto max-w-6xl p-4'>
        <LoadingSkeleton lines={8} />
      </div>
    )
  }

  return (
    <div className='mx-auto max-w-6xl space-y-4 p-4 pb-24 lg:pb-6'>
      <h1 className='text-2xl font-bold text-ft-text dark:text-ft-text-dark'>Presupuestos mensuales</h1>

      {conversionWarning && (
        <p className='rounded-ft-lg bg-ft-warning/20 px-3 py-2 text-sm text-ft-text dark:text-ft-text-dark' role='status'>
          {conversionWarning}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={fetchData} />}

      {!hasAnyBudget && mergedData.length > 0 && (
        <EmptyState
          title='Definí tu primer presupuesto'
          description='Elegí una categoría de gasto y establecé un límite mensual para empezar a hacer seguimiento.'
        />
      )}

      {mergedData.length === 0 && (
        <EmptyState
          title='No hay categorías de gasto'
          description='Creá categorías de tipo egreso para poder definir presupuestos.'
        />
      )}

      <section className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
        {mergedData.map((item) => (
          <BudgetCard key={item.id} category={item} onSave={handleSaveBudget} />
        ))}
      </section>
    </div>
  )
}

function BudgetCard ({
  category,
  onSave
}: {
  category: CategoryWithBudget
  onSave: (categoryId: number, amount: string, budgetId?: number) => void
}) {
  const [amount, setAmount] = useState(category.budget ? String(category.budget.amount) : '')
  const [isEditing, setIsEditing] = useState(false)

  const spent = category.budget?.spent ?? 0
  const limit = category.budget?.amount ?? 0
  const remaining = category.budget?.remaining ?? (limit - spent)
  const isOverBudget = remaining < 0
  const hasProgressData = category.budget && category.budget.spent != null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSave(category.id, amount, category.budget?.id)
    setIsEditing(false)
  }

  return (
    <Card className='p-4'>
      <div className='mb-3 flex items-center justify-between gap-2'>
        <h2 className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{category.name}</h2>
        {category.budget && (
          <span className={`text-xs font-semibold ${isOverBudget ? 'text-ft-danger dark:text-ft-danger-dark' : 'text-ft-success dark:text-ft-success-dark'}`}>
            {isOverBudget ? 'Excedido' : 'En rango'}
          </span>
        )}
      </div>

      {category.budget && !isEditing && hasProgressData
        ? (
          <>
            <BudgetProgressBar spent={spent} limit={limit} label={category.name} />
            <Button variant='secondary' className='mt-4 w-full' onClick={() => setIsEditing(true)}>
              Editar límite
            </Button>
          </>
          )
        : (
          <form onSubmit={handleSubmit} className='space-y-3'>
            <InputText
              type='number'
              label='Límite mensual'
              inputId={`budget-${category.id}`}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder='Ej: 50000'
            />
            <div className='flex gap-2'>
              <Button type='submit' className='flex-1'>Guardar</Button>
              {category.budget && (
                <Button type='button' variant='secondary' onClick={() => setIsEditing(false)}>
                  Cancelar
                </Button>
              )}
            </div>
          </form>
          )}
    </Card>
  )
}
