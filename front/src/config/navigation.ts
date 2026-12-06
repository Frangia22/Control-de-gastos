import type { NavigationConfig } from '../types/navigation'

export const navigationConfig: NavigationConfig = {
  schemaVersion: 1,
  items: [
    { id: 'dashboard', path: '/dashboard', label: 'Inicio', icon: 'HomeIcon', roles: ['*'], bottomBar: true, order: 1 },
    { id: 'income', path: '/income', label: 'Ingresos', icon: 'IncomesIcon', roles: ['*'], bottomBar: true, order: 2 },
    { id: 'expense', path: '/expense', label: 'Egresos', icon: 'ExpensesIcon', roles: ['*'], bottomBar: true, order: 3 },
    { id: 'budgets', path: '/budgets', label: 'Presupuestos', shortLabel: 'Presup.', icon: 'BudgetsIcon', roles: ['*'], bottomBar: true, order: 4 },
    { id: 'savings', path: '/savings', label: 'Ahorros', icon: 'SavingsIcon', roles: ['*'], bottomBar: true, order: 5 },
    { id: 'ai-connections', path: '/ai-connections', label: 'Conexiones IA', shortLabel: 'IA', icon: 'SparklesIcon', roles: ['*'], bottomBar: true, order: 6 },
    { id: 'account', path: '/account', label: 'Cuenta', icon: 'UserIcon', roles: ['*'], bottomBar: true, order: 7 },
    { id: 'users', path: '/users', label: 'Usuarios', icon: 'UsersIcon', roles: ['Admin'], bottomBar: false, order: 8 },
    { id: 'config', path: '/config', label: 'Configuración', icon: 'ConfigAccountIcon', roles: ['Admin'], bottomBar: false, order: 9 }
  ]
}
