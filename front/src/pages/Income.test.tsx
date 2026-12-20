import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router-dom'
import Income from './Income'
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
    movementTypeId: 1,
    title: 'Ingresos',
    singular: 'ingreso',
    totalAmountLabel: 'Total en pesos',
    totalQuantityLabel: 'Total ingresos',
    categoryFilter: 'income',
    headers: [],
    showStatus: false
  },
  amountTotal: 2000,
  quantityTotal: 2,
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
      <MemoryRouter initialEntries={['/income']}>
        <Income />
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

describe('Income page', () => {
  afterEach(cleanup)

  beforeEach(() => {
    vi.mocked(useMovementPage).mockReturnValue(basePage)
  })

  it('presenta una cabecera clara con la acción principal', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Ingresos' })).toBeInTheDocument()
    expect(screen.getByText(/registrá y consultá tus ingresos/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Agregar ingreso/i })).toBeInTheDocument()
  })

  it('el total conserva los centavos y usa el formato es-AR', () => {
    vi.mocked(useMovementPage).mockReturnValue({ ...basePage, amountTotal: 524630.5 })
    renderPage()
    expect(screen.getByRole('region', { name: 'Total en pesos' }).textContent?.replace(/\u00a0/g, ' ')).toContain('$ 524.630,50')
  })

  it('sin cotización no inventa un $ 0: muestra un guion y lo explica', () => {
    vi.mocked(useMovementPage).mockReturnValue({ ...basePage, amountTotal: null })
    renderPage()
    const region = screen.getByRole('region', { name: 'Total en pesos' })
    expect(region).toHaveTextContent('—')
    expect(region).toHaveTextContent(/sin cotización/i)
    expect(region).not.toHaveTextContent('$ 0')
  })

  it('si no se pudo cargar el total lo dice y no lo confunde con falta de cotización', () => {
    vi.mocked(useMovementPage).mockReturnValue({ ...basePage, amountTotal: 0, totalsError: true })
    renderPage()
    const region = screen.getByRole('region', { name: 'Total en pesos' })
    expect(region).toHaveTextContent('—')
    expect(region).toHaveTextContent('No se pudo cargar el total')
    expect(region).not.toHaveTextContent(/cotización/i)
    fireEvent.click(within(region).getByRole('button', { name: 'Reintentar total' }))
    expect(basePage.handleRetryTotals).toHaveBeenCalledTimes(1)
  })

  it('el encabezado no lleva un kicker «Movimientos» sobre el título', () => {
    renderPage()
    expect(screen.queryByText('Movimientos', { selector: 'p' })).not.toBeInTheDocument()
  })

  it('ancla la acción principal en la zona del pulgar, sobre la barra inferior', () => {
    renderPage()
    const add = screen.getByRole('button', { name: /Agregar ingreso/i })
    expect(add.className).toMatch(/(^|\s)fixed(\s|$)/)
    expect(add.className).toMatch(/bottom-\[calc\(4rem\+env\(safe-area-inset-bottom\)/)
    expect(add.className).toMatch(/lg:static/)
  })

  it('muestra error de API cuando listError está presente', () => {
    vi.mocked(useMovementPage).mockReturnValue({
      ...basePage,
      listError: 'No se pudo cargar los ingresos.'
    })
    renderPage()
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar los ingresos.')
  })

  it('Reintentar vuelve a pedir los datos en lugar de solo ocultar el error', () => {
    const handleRetry = vi.fn()
    vi.mocked(useMovementPage).mockReturnValue({
      ...basePage,
      listError: 'No se pudo cargar los ingresos.',
      handleRetry
    })
    renderPage()
    screen.getByRole('button', { name: /reintentar/i }).click()
    expect(handleRetry).toHaveBeenCalledTimes(1)
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderPage()
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
