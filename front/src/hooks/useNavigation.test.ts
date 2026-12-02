import { describe, expect, it } from 'vitest'
import { filterNavItems } from './useNavigation'
import { navigationConfig } from '../config/navigation'

describe('filterNavItems', () => {
  it('devuelve 7 ítems en bottom bar para usuario estándar', () => {
    const items = filterNavItems(navigationConfig.items, 'User', { bottomBarOnly: true })
    expect(items).toHaveLength(7)
    expect(items.map((i) => i.id)).toEqual([
      'dashboard', 'income', 'expense', 'budgets', 'savings', 'ai-connections', 'account'
    ])
  })

  it('incluye Users y Config en sidebar para Admin', () => {
    const items = filterNavItems(navigationConfig.items, 'Admin')
    expect(items.some((i) => i.id === 'users')).toBe(true)
    expect(items.some((i) => i.id === 'config')).toBe(true)
  })

  it('excluye Users y Config para usuario no Admin', () => {
    const items = filterNavItems(navigationConfig.items, 'User')
    expect(items.some((i) => i.id === 'users')).toBe(false)
    expect(items.some((i) => i.id === 'config')).toBe(false)
  })

  it('llama Presupuestos a la sección y le da a Conexiones IA un ícono propio', () => {
    const budgets = navigationConfig.items.find((item) => item.id === 'budgets')
    const ai = navigationConfig.items.find((item) => item.id === 'ai-connections')
    const config = navigationConfig.items.find((item) => item.id === 'config')
    expect(budgets?.label).toBe('Presupuestos')
    expect(ai?.icon).toBe('SparklesIcon')
    expect(ai?.icon).not.toBe(config?.icon)
  })
})
