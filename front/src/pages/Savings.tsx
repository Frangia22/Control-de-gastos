import { Total, TotalVisibility } from '../components/ui/TotalVisibility'
import { useEffect, useState, type FormEvent } from 'react'
import { formatMoney } from '../helpers/movementFormat'
import { Button } from '../components/ui/Button'
import { Calendar, Dropdown, InputText } from '../components/Input'
import { Modal } from '../components/Modal'
import { Popups } from '../components/Popups'
import { SavingsEmpty } from '../components/savings/SavingsEmpty'
import { WalletCard } from '../components/savings/WalletCard'
import { Card } from '../components/ui/Card'
import { ConfirmSheet } from '../components/ui/ConfirmSheet'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { FloatingAction, PageContainer, PageHeader } from '../components/ui/PageLayout'
import { useSavings } from '../hooks/useSavings'
import { useCategories } from '../hooks/useCategories'
import { useCurrencySelector } from '../hooks/useCurrencySelector'
import { CurrencySelector } from '../components/CurrencySelector'
import { getAllPayments } from '../services/wayToPay'
import type {
  Category,
  Currency,
  CurrencyCode,
  WalletTransactionType,
  CreateWalletPayload,
  WalletTransactionPayload,
  WalletTransferPayload
} from '../types'

type PaymentOption = { id: number; name: string }
type PopupState = { success: boolean; error: boolean }

export default function Savings () {
  const {
    wallets,
    presets,
    selectedWallet,
    loading,
    error,
    refreshWallets,
    openWallet,
    closeWallet,
    createWallet,
    deleteWallet,
    registerWalletTransaction,
    transferBetweenWallets
  } = useSavings()

  const { categories } = useCategories() as { categories: Category[] }
  const { currencies, currencyCode, setCurrencyCodeDirect, resetCurrency } = useCurrencySelector() as {
    currencies: Currency[]
    currencyCode: CurrencyCode
    setCurrencyCodeDirect: (code: CurrencyCode) => void
    resetCurrency: (code?: CurrencyCode) => void
  }
  const [payments, setPayments] = useState<PaymentOption[]>([])

  const [showCreate, setShowCreate] = useState(false)
  const [showTransaction, setShowTransaction] = useState(false)
  const [showTransfer, setShowTransfer] = useState(false)
  const [transactionType, setTransactionType] = useState<WalletTransactionType>('deposit')
  const [submitting, setSubmitting] = useState(false)
  const [show, setShow] = useState<PopupState>({ success: false, error: false })
  const [message, setMessage] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const [walletName, setWalletName] = useState('')
  const [selectedPreset, setSelectedPreset] = useState('')
  const [initialAmount, setInitialAmount] = useState('')
  const [initialCurrency, setInitialCurrency] = useState<CurrencyCode>('ARS')

  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [linkMonthlyFlow, setLinkMonthlyFlow] = useState(false)
  const [category, setCategory] = useState('')
  const [wayToPay, setWayToPay] = useState('')

  const [fromWalletId, setFromWalletId] = useState('')
  const [toWalletId, setToWalletId] = useState('')
  const [categoryExpense, setCategoryExpense] = useState('')
  const [categoryIncome, setCategoryIncome] = useState('')

  useEffect(() => {
    getAllPayments().then(setPayments).catch(console.error)
  }, [])

  useEffect(() => {
    if (payments.length > 0 && !wayToPay) {
      setWayToPay(String(payments[0].id))
    }
  }, [payments, wayToPay])

  const incomeCategories = categories.filter((cat) => cat.type === 'income')
  const expenseCategories = categories.filter((cat) => cat.type === 'expense')

  const notify = (success: boolean, text: string) => {
    setMessage(text)
    setShow({ success, error: !success })
  }

  const resetTransactionForm = () => {
    setAmount('')
    setNotes('')
    setDate(new Date().toISOString().split('T')[0])
    setLinkMonthlyFlow(false)
    setCategory('')
    resetCurrency()
    setSubmitting(false)
  }

  const handleCreateWallet = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      const presetName = presets.find((p) => String(p.id) === selectedPreset)?.name
      const payload: CreateWalletPayload = {
        name: walletName.trim() || presetName || '',
        idWalletPreset: selectedPreset ? Number(selectedPreset) : null,
        initialBalances: initialAmount
          ? [{ currencyCode: initialCurrency, amount: Number(initialAmount) }]
          : []
      }
      if (!payload.name) throw new Error('Ingresá un nombre para la wallet.')
      await createWallet(payload)
      setShowCreate(false)
      setWalletName('')
      setSelectedPreset('')
      setInitialAmount('')
      await refreshWallets()
      notify(true, 'Wallet creada correctamente.')
    } catch (err) {
      notify(false, err instanceof Error ? err.message : 'Error al crear la wallet.')
      setSubmitting(false)
    }
  }

  const handleTransaction = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || !selectedWallet) return
    setSubmitting(true)
    try {
      const payload: WalletTransactionPayload = {
        type: transactionType,
        amount: Number(amount),
        currencyCode,
        date,
        notes,
        linkMonthlyFlow,
        idCategory: linkMonthlyFlow ? Number(category) : undefined,
        idWayToPay: linkMonthlyFlow ? Number(wayToPay) : undefined,
        detail: notes || `${transactionType === 'deposit' ? 'Depósito' : 'Retiro'} ${selectedWallet.name}`
      }
      await registerWalletTransaction(selectedWallet.id, payload)
      setShowTransaction(false)
      resetTransactionForm()
      await openWallet(selectedWallet.id)
      await refreshWallets()
      notify(true, 'Movimiento registrado.')
    } catch (err) {
      notify(false, err instanceof Error ? err.message : 'Error al registrar el movimiento.')
      setSubmitting(false)
    }
  }

  const handleTransfer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      const payload: WalletTransferPayload = {
        fromWalletId: Number(fromWalletId),
        toWalletId: Number(toWalletId),
        amount: Number(amount),
        currencyCode,
        date,
        notes,
        linkMonthlyFlow,
        idCategoryExpense: linkMonthlyFlow ? Number(categoryExpense) : undefined,
        idCategoryIncome: linkMonthlyFlow ? Number(categoryIncome) : undefined,
        idWayToPay: linkMonthlyFlow ? Number(wayToPay) : undefined
      }
      await transferBetweenWallets(payload)
      setShowTransfer(false)
      resetTransactionForm()
      setFromWalletId('')
      setToWalletId('')
      await refreshWallets()
      if (selectedWallet) await openWallet(selectedWallet.id)
      notify(true, 'Transferencia realizada.')
    } catch (err) {
      notify(false, err instanceof Error ? err.message : 'Error al transferir.')
      setSubmitting(false)
    }
  }

  const handleDeleteWallet = async () => {
    if (!selectedWallet || submitting) return
    setConfirmDelete(false)
    setSubmitting(true)
    try {
      await deleteWallet(selectedWallet.id)
      closeWallet()
      await refreshWallets()
      notify(true, 'Wallet eliminada.')
    } catch (err) {
      notify(false, err instanceof Error ? err.message : 'Error al eliminar la wallet.')
      setSubmitting(false)
    }
  }

  const openTransactionModal = (type: WalletTransactionType) => {
    resetTransactionForm()
    setTransactionType(type)
    setShowTransaction(true)
  }

  if (loading && wallets.length === 0 && !selectedWallet) {
    return (
      <PageContainer>
        <LoadingSkeleton lines={6} />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title='Ahorros'
        description='Organizá tus fondos, registrá movimientos y seguí tus objetivos por moneda.'
        action={(
          <div className='flex flex-wrap gap-2'>
            <TotalVisibility />
            {!selectedWallet && <FloatingAction onClick={() => setShowCreate(true)}>Nueva wallet</FloatingAction>}
            <Button type='button' variant='secondary' onClick={() => { resetTransactionForm(); setShowTransfer(true) }}>
              Transferir
            </Button>
            {selectedWallet && (
              <Button type='button' variant='ghost' onClick={closeWallet}>Volver al listado</Button>
            )}
          </div>
        )}
      />

      {error && <ErrorState message={error} onRetry={refreshWallets} />}

      {!selectedWallet && (
        <section className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
          {wallets.map((wallet) => (
            <WalletCard key={wallet.id} wallet={wallet} onSelect={openWallet} />
          ))}
          {wallets.length === 0 && <div className='col-span-full'><SavingsEmpty onCreateWallet={() => setShowCreate(true)} /></div>}
        </section>
      )}

      {selectedWallet && (
        <section className='space-y-6'>
          <Card className='p-5 md:p-6'>
            <p className='text-xs font-semibold uppercase tracking-wide text-ft-text-muted dark:text-ft-text-muted-dark'>Wallet seleccionada</p>
            <h2 className='m-0 mt-1 break-words text-2xl font-semibold tracking-tight text-ft-text dark:text-ft-text-dark'>{selectedWallet.name}</h2>
            <div className='mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3'>
              {selectedWallet.balances?.map((entry) => (
                <div key={entry.currencyCode} className='min-w-0 break-words rounded-ft-xl bg-ft-surface-muted p-4 dark:bg-ft-surface-muted-dark'>
                  <p className='text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>{entry.currencyCode}</p>
                  <p className='m-0 mt-1 text-xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark'>
                    <Total>{formatMoney(entry.amount, entry.currencyCode)}</Total>
                  </p>
                </div>
              ))}
            </div>
            {selectedWallet.conversionAvailable && selectedWallet.totalConvertedArs != null
              ? (
                <p className='m-0 mt-4 text-lg font-semibold tabular-nums text-ft-success dark:text-ft-success-dark'>
                  Total convertido: <Total>{formatMoney(selectedWallet.totalConvertedArs, 'ARS')}</Total>
                </p>
                )
              : (
                <p className='mt-4 text-sm text-ft-warning dark:text-ft-warning-dark'>
                  No se pudo calcular el total convertido a ARS en este momento.
                </p>
                )}
            <div className='mt-6 flex flex-wrap gap-3'>
              <Button type='button' onClick={() => openTransactionModal('deposit')}>Depósito</Button>
              <Button type='button' variant='secondary' onClick={() => openTransactionModal('withdrawal')}>Retiro</Button>
            </div>
            <div className='mt-6 border-t border-ft-border pt-5 dark:border-ft-border-dark'>
              <Button type='button' variant='destructive' onClick={() => setConfirmDelete(true)} disabled={submitting}>Eliminar wallet</Button>
            </div>
          </Card>

          <Card className='p-5 md:p-6'>
            <h3 className='mb-4 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>Historial</h3>
            <div className='space-y-2'>
              {(selectedWallet.transactions || []).map((tx) => (
                <div key={tx.id} className='flex items-center justify-between border-b border-ft-border py-2 text-sm dark:border-ft-border-dark'>
                  <div>
                    <p className='text-ft-text dark:text-ft-text-dark'>{tx.type === 'deposit' ? 'Depósito' : 'Retiro'}</p>
                    <p className='text-ft-text-muted dark:text-ft-text-muted-dark'>{String(tx.date).slice(0, 10)}</p>
                  </div>
                  <p className={tx.type === 'deposit' ? 'font-medium tabular-nums text-ft-success dark:text-ft-success-dark' : 'font-medium tabular-nums text-ft-danger dark:text-ft-danger-dark'}>
                    {formatMoney(tx.amount, tx.currencyCode, tx.type === 'deposit' ? 'income' : 'expense')}
                  </p>
                </div>
              ))}
              {(selectedWallet.transactions || []).length === 0 && (
                <p className='text-ft-text-muted dark:text-ft-text-muted-dark'>Sin movimientos todavía.</p>
              )}
            </div>
          </Card>
        </section>
      )}

      {showCreate && (
        <Modal header='Nueva wallet' onClick={() => setShowCreate(false)}>
          <form onSubmit={handleCreateWallet} className='mx-auto w-full max-w-xl space-y-4'>
            <Dropdown
              optionLabel='Sugerencia (opcional)'
              name='preset'
              value={selectedPreset}
              onChange={(e) => {
                setSelectedPreset(e.target.value)
                const preset = presets.find((p) => String(p.id) === e.target.value)
                if (preset) setWalletName(preset.name)
              }}
              options={[{ id: '', name: 'Personalizado' }, ...presets]}
            />
            <InputText label='Nombre' inputId='wallet-name' value={walletName} onChange={(e) => setWalletName(e.target.value)} />
            <InputText label='Saldo inicial (opcional)' inputId='initial-amount' type='number' value={initialAmount} onChange={(e) => setInitialAmount(e.target.value)} />
            <Dropdown optionLabel='Moneda inicial' name='initial-currency' value={initialCurrency} onChange={(e) => setInitialCurrency(e.target.value as CurrencyCode)} options={currencies.map((c) => ({ id: c.code, name: c.code }))} />
            <div className='flex justify-end border-t border-ft-border pt-4 dark:border-ft-border-dark'>
              <Button type='submit' className='w-full sm:w-auto' disabled={submitting}>{submitting ? 'Guardando...' : 'Crear wallet'}</Button>
            </div>
          </form>
        </Modal>
      )}

      {showTransaction && (
        <Modal header={transactionType === 'deposit' ? 'Registrar depósito' : 'Registrar retiro'} onClick={() => setShowTransaction(false)}>
          <form onSubmit={handleTransaction} className='mx-auto w-full max-w-xl space-y-4'>
            <InputText label='Monto' inputId='tx-amount' type='number' value={amount} onChange={(e) => setAmount(e.target.value)} />
            <CurrencySelector currencies={currencies} value={currencyCode} onChange={(e) => setCurrencyCodeDirect(e.target.value as CurrencyCode)} />
            <Calendar label='Fecha' name='tx-date' value={date} onChange={(e) => setDate(e.target.value)} />
            <InputText label='Notas' inputId='tx-notes' value={notes} onChange={(e) => setNotes(e.target.value)} />
            <label htmlFor='transaction-monthly-flow' className='mb-4 flex min-h-touch items-center gap-2 text-sm text-ft-text dark:text-ft-text-dark'>
              <input id='transaction-monthly-flow' className='h-5 w-5 rounded border-ft-border accent-ft-primary dark:border-ft-border-dark' type='checkbox' checked={linkMonthlyFlow} onChange={(e) => setLinkMonthlyFlow(e.target.checked)} />
              Vincular con flujo mensual
            </label>
            {linkMonthlyFlow && (
              <>
                <Dropdown
                  optionLabel='Categoría'
                  name='category'
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={transactionType === 'deposit' ? expenseCategories : incomeCategories}
                />
                <Dropdown optionLabel='Forma de pago' name='waytopay' value={wayToPay} onChange={(e) => setWayToPay(e.target.value)} options={payments} />
              </>
            )}
            <div className='flex justify-end border-t border-ft-border pt-4 dark:border-ft-border-dark'>
              <Button type='submit' className='w-full sm:w-auto' disabled={submitting}>{submitting ? 'Guardando...' : 'Confirmar'}</Button>
            </div>
          </form>
        </Modal>
      )}

      {showTransfer && (
        <Modal header='Transferir entre wallets' onClick={() => setShowTransfer(false)}>
          <form onSubmit={handleTransfer} className='mx-auto w-full max-w-xl space-y-4'>
            <Dropdown optionLabel='Wallet origen' name='from' value={fromWalletId} onChange={(e) => setFromWalletId(e.target.value)} options={wallets.map((w) => ({ id: w.id, name: w.name }))} />
            <Dropdown optionLabel='Wallet destino' name='to' value={toWalletId} onChange={(e) => setToWalletId(e.target.value)} options={wallets.map((w) => ({ id: w.id, name: w.name }))} />
            <InputText label='Monto' inputId='transfer-amount' type='number' value={amount} onChange={(e) => setAmount(e.target.value)} />
            <CurrencySelector currencies={currencies} value={currencyCode} onChange={(e) => setCurrencyCodeDirect(e.target.value as CurrencyCode)} />
            <Calendar label='Fecha' name='transfer-date' value={date} onChange={(e) => setDate(e.target.value)} />
            <label htmlFor='transfer-monthly-flow' className='mb-4 flex min-h-touch items-center gap-2 text-sm text-ft-text dark:text-ft-text-dark'>
              <input id='transfer-monthly-flow' className='h-5 w-5 rounded border-ft-border accent-ft-primary dark:border-ft-border-dark' type='checkbox' checked={linkMonthlyFlow} onChange={(e) => setLinkMonthlyFlow(e.target.checked)} />
              Vincular egreso + ingreso mensual
            </label>
            {linkMonthlyFlow && (
              <>
                <Dropdown optionLabel='Categoría egreso' name='cat-expense' value={categoryExpense} onChange={(e) => setCategoryExpense(e.target.value)} options={expenseCategories} />
                <Dropdown optionLabel='Categoría ingreso' name='cat-income' value={categoryIncome} onChange={(e) => setCategoryIncome(e.target.value)} options={incomeCategories} />
                <Dropdown optionLabel='Forma de pago' name='waytopay-transfer' value={wayToPay} onChange={(e) => setWayToPay(e.target.value)} options={payments} />
              </>
            )}
            <div className='flex justify-end border-t border-ft-border pt-4 dark:border-ft-border-dark'>
              <Button type='submit' className='w-full sm:w-auto' disabled={submitting}>{submitting ? 'Transfiriendo...' : 'Confirmar transferencia'}</Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmSheet
        open={confirmDelete && selectedWallet !== null}
        title='Eliminar wallet'
        message={selectedWallet ? `¿Eliminar la wallet «${selectedWallet.name}»? Se pierden sus saldos y movimientos. No se puede deshacer.` : ''}
        confirmLabel='Eliminar'
        busy={submitting}
        onConfirm={handleDeleteWallet}
        onCancel={() => setConfirmDelete(false)}
      />

      {(show.success || show.error) && (
        <Popups
          showMessage={show.success || show.error}
          message={message}
          tone={show.error ? 'error' : 'success'}
          onClick={() => setShow({ success: false, error: false })}
        />
      )}
    </PageContainer>
  )
}
