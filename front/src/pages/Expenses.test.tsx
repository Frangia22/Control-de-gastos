import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router-dom'
import Expenses from './Expenses'
import { AuthContext } from '../context/useAuth'

vi.mock('../hooks/useMovementPage', () => ({
  useMovementPage: vi.fn()
}))

import { useMovementPage } from '../hooks/useMovementPage'

const authValue = {
  user: { username: 'test', rol: 'User', permissions: ['createMovement', 'updateMovement'] },
  token: 'jwt',
  login: vi.fn(),
  logout: vi.fn(),
  verifyExpirationToken: async () => {}
}

const basePage: ReturnType<typeof useMovementPage> = {
  config: {
    movementTypeId: 2,
    title: 'Egresos',
    singular: 'egreso',
    totalAmountLabel: 'Total en pesos',
    totalQuantityLabel: 'Total egresos',
    categoryFilter: 'expense',
    headers: [],
    showStatus: true
  },
  amountTotal: 1000,
  quantityTotal: 3,
  loadingCard: false,
  dataRow: [],
  totalPages: 1,
  currentPage: 0,
  loading: false,
  listError: '',
  setListError: vi.fn(),
  visible: false,
  setVisible: vi.fn(),
  visibleDetail: false,
  setVisibleDetail: vi.fn(),
  show: { error: false, success: false },
  setShow: vi.fn(),
  message: '',
  amount: '',
  detail: '',
  date: '2026-08-30',
  waytopay: 1,
  status: 'Pagado',
  reference: '',
  category: '',
  showMoreOptions: false,
  setShowMoreOptions: vi.fn(),
  errors: { amount: '', detail: '', date: '', waytopay: '', status: '', reference: '', category: '' },
  filteredCategories: [],
  payments: [],
  currencies: [],
  currencyCode: 'ARS',
  setCurrencyCode: vi.fn(),
  showCurrencyConfirm: false,
  confirmCurrencyChange: vi.fn(),
  cancelCurrencyChange: vi.fn(),
  search: '',
  rows: 5,
  typeForm: { edit: false, id: null },
  idMovement: '',
  canCreate: true,
  canEdit: true,
  handleSearch: vi.fn(),
  handlePageChange: vi.fn(),
  handleRowsChange: vi.fn(),
  handleAmountChange: vi.fn(),
  handleDetailChange: vi.fn(),
  handleDateChange: vi.fn(),
  handleWayToPayChange: vi.fn(),
  handleStatusChange: vi.fn(),
  handleReferenceChange: vi.fn(),
  handleCategoryChange: vi.fn(),
  clickCloseModal: vi.fn(),
  handleSubmit: vi.fn(),
  handleEdit: vi.fn(),
  handleDelete: vi.fn(),
  handleViewDetail: vi.fn(),
  handleRetry: vi.fn(),
  handleRetryTotals: vi.fn(),
  totalsError: false,
  handleClearSearch: vi.fn(),
  dialogError: '',
  highlightedIds: [],
  setDialogError: vi.fn(),
  detailCurrency: 'ARS',
  isFormValid: () => false
}

function renderPage () {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/expense']}>
        <Expenses />
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

describe('Expenses page', () => {
  afterEach(cleanup)

  beforeEach(() => {
    vi.mocked(useMovementPage).mockReturnValue(basePage)
  })

  it('presenta una cabecera clara con la acción principal', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Egresos' })).toBeInTheDocument()
    expect(screen.getByText(/registrá y controlá tus egresos/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Agregar egreso/i })).toBeInTheDocument()
  })

  it('muestra error de API cuando listError está presente', () => {
    vi.mocked(useMovementPage).mockReturnValue({
      ...basePage,
      listError: 'No se pudo cargar los egresos.'
    })
    renderPage()
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar los egresos.')
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderPage()
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
