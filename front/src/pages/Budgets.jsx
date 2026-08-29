import { useState, useEffect } from 'react'
import { getAllCategories } from '../services/categories'
import { getBudgetsStatus, createBudget, updateBudget } from '../services/budgets'
import { InputText } from '../components/Input'
import { Button } from '../components/ButtonsTable'

export default function Budgets () {
  const [categories, setCategories] = useState([])
  const [budgetsStatus, setBudgetsStatus] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [cats, stats] = await Promise.all([
        getAllCategories(),
        getBudgetsStatus()
      ])
      setCategories(cats)
      setBudgetsStatus(Array.isArray(stats) ? stats : (stats.budgets || []))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSaveBudget = async (categoryId, amount, budgetId) => {
    try {
      if (budgetId) {
        await updateBudget(budgetId, { amount: parseFloat(amount) })
      } else {
        await createBudget({ idCategory: categoryId, amount: parseFloat(amount) })
      }
      fetchData() // Refresh data
    } catch (error) {
      console.error('Error saving budget:', error)
    }
  }

  if (loading) return <div className='p-4 text-white'>Cargando presupuestos...</div>

  // Merge categories with budgets
  const mergedData = categories.filter(c => c.type === 'expense').map(cat => {
    const budget = budgetsStatus.find(b => b.idCategory === cat.id)
    return {
      ...cat,
      budget
    }
  })

  return (
    <main className='flex flex-col w-full lg:ml-[48px] lg:w-[calc(100vw-64px)] p-4'>
      <h1 className='text-2xl font-bold text-slate-50 mb-[20px]'>Presupuestos Mensuales</h1>

      <section className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-[20px]'>
        {mergedData.map(item => (
          <BudgetCard key={item.id} category={item} onSave={handleSaveBudget} />
        ))}
      </section>
    </main>
  )
}

function BudgetCard ({ category, onSave }) {
  const [amount, setAmount] = useState(category.budget ? category.budget.amount : '')
  const [isEditing, setIsEditing] = useState(false)

  const percentage = category.budget ? Math.min(category.budget.percentage, 100) : 0
  const spent = category.budget ? category.budget.spent : 0
  const limit = category.budget ? category.budget.amount : 0
  const remaining = category.budget ? category.budget.remaining : 0

  const isOverBudget = remaining < 0

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(category.id, amount, category.budget?.id)
    setIsEditing(false)
  }

  return (
    <article className='bg-slate-800 rounded-lg p-4 shadow-md my-[20px]'>
      <div className='flex flex-col justify-between items-center gap-[10px] mb-2'>
        <h3 className='text-lg font-semibold text-slate-100 mb-0'>{category.name}</h3>
        {category.budget && (
          <span className={`text-sm font-bold ${isOverBudget ? 'text-red-500' : 'text-green-500'}`}>
            {isOverBudget ? 'Excedido' : 'En rango'}
          </span>
        )}
      </div>

      {category.budget && !isEditing
        ? (
          <div className='mb-4'>
            <div className='flex justify-between text-sm text-slate-300 mb-1'>
              <span>Gastado: ${spent}</span>
              <span>Límite: ${limit}</span>
            </div>
            <div className='w-full bg-slate-700 rounded-full h-2.5 mb-2'>
              <div
                className={`h-2.5 rounded-full ${isOverBudget ? 'bg-red-600' : 'bg-blue-600'}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <p className='text-sm text-slate-400'>
              {isOverBudget
                ? `Te pasaste por $${Math.abs(remaining)}`
                : `Te quedan $${remaining} disponibles`}
            </p>
            <Button
              onClick={() => setIsEditing(true)}
              buttonStyle='text-sm flex-1 py-2'
              title='Editar Límite'
            />
          </div>
          )
        : (
          <form onSubmit={handleSubmit} className='flex flex-col mb-0'>
            <label className='text-slate-300 font-semibold'>Definir Límite Mensual</label>
            <div className='flex flex-col gap-2'>
              <InputText
                type='number'
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder='Ej: 50000'
                required
              />
              <Button
                type='submit'
                buttonStyle='text-sm flex-1 py-2'
                title='Guardar'
              />
              {isEditing && (
                <Button
                  type='button'
                  onClick={() => setIsEditing(false)}
                  buttonStyle='text-sm flex-1 py-2'
                  title='Cancelar'
                />
              )}
            </div>
          </form>
          )}
    </article>
  )
}
