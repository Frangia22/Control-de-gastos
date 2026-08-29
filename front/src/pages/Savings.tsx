// Componentes legacy en .jsx sin declaraciones de tipos (RF-4: convivencia incremental).
// @ts-nocheck
import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../components/ButtonsTable'
import { Calendar, Dropdown, InputText } from '../components/Input'
import { Modal } from '../components/Modal'
import { Popups } from '../components/Popups'
import { useSavings } from '../hooks/useSavings'
import { useCategories } from '../hooks/useCategories'
import { useCurrencySelector } from '../hooks/useCurrencySelector'
import { CurrencySelector } from '../components/CurrencySelector'
import { getAllPayments } from '../services/wayToPay'
import { SavingsIcon } from '../partials/Icons'
import type {
  Category,
  Currency,
  CurrencyCode,
  WalletBalance,
  WalletTransactionType,
  CreateWalletPayload,
  WalletTransactionPayload,
  WalletTransferPayload
} from '../types'

type PaymentOption = { id: number; name: string }
type PopupState = { success: boolean; error: boolean }

const buttonStyle = 'rounded-lg bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold my-2 py-1.5 px-3'

const formatBalances = (balances: WalletBalance[] = []) => {
  return balances
    .filter((entry) => Number(entry.amount) !== 0)
    .map((entry) => `${entry.currencyCode} ${Number(entry.amount).toLocaleString('es-AR')}`)
    .join(' · ') || 'Sin saldo'
}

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
    if (!window.confirm(`¿Eliminar la wallet "${selectedWallet.name}"?`)) return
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
    return <main className='p-4 text-slate-50'>Cargando ahorros...</main>
  }

  return (
    <main className='flex flex-col w-full lg:ml-[48px] lg:w-[calc(100vw-64px)] p-4 pb-24'>
      <header className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6'>
        <div className='flex items-center gap-3'>
          <SavingsIcon classIcon='w-8 h-8' />
          <h1 className='text-2xl font-bold text-slate-50'>Ahorros</h1>
        </div>
        <div className='flex flex-wrap gap-2'>
          <Button type='button' title='Nueva wallet' buttonStyle={buttonStyle} onClick={() => setShowCreate(true)} />
          <Button type='button' title='Transferir' buttonStyle={buttonStyle} onClick={() => { resetTransactionForm(); setShowTransfer(true) }} />
          {selectedWallet && (
            <Button type='button' title='Volver al listado' buttonStyle={buttonStyle} onClick={closeWallet} />
          )}
        </div>
      </header>

      {error && (
        <p className='mb-4 rounded-md bg-red-500/20 px-4 py-2 text-sm text-red-100'>{error}</p>
      )}

      {!selectedWallet && (
        <section className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
          {wallets.map((wallet) => (
            <button
              key={wallet.id}
              type='button'
              onClick={() => openWallet(wallet.id)}
              className='text-left rounded-xl bg-slate-800 border border-slate-700 p-4 hover:border-violet-500 transition-colors'
            >
              <h2 className='text-lg font-semibold text-slate-100'>{wallet.name}</h2>
              <p className='text-sm text-slate-400 mt-2'>{formatBalances(wallet.balances)}</p>
              {wallet.conversionAvailable && wallet.totalConvertedArs != null && (
                <p className='text-sm text-green-400 mt-2'>
                  Total ≈ $ {wallet.totalConvertedArs.toLocaleString('es-AR')} ARS
                </p>
              )}
            </button>
          ))}
          {wallets.length === 0 && (
            <p className='text-slate-400 col-span-full'>Todavía no tenés wallets. Creá la primera.</p>
          )}
        </section>
      )}

      {selectedWallet && (
        <section className='space-y-6'>
          <article className='rounded-xl bg-slate-800 border border-slate-700 p-5'>
            <h2 className='text-xl font-bold text-slate-100'>{selectedWallet.name}</h2>
            <div className='grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4'>
              {selectedWallet.balances?.map((entry) => (
                <div key={entry.currencyCode} className='rounded-lg bg-slate-900/60 p-3'>
                  <p className='text-xs text-slate-400'>{entry.currencyCode}</p>
                  <p className='text-lg font-semibold text-slate-100'>
                    {Number(entry.amount).toLocaleString('es-AR')}
                  </p>
                </div>
              ))}
            </div>
            {selectedWallet.conversionAvailable && selectedWallet.totalConvertedArs != null ? (
              <p className='mt-4 text-green-400 font-medium'>
                Total convertido: $ {selectedWallet.totalConvertedArs.toLocaleString('es-AR')} ARS
              </p>
            ) : (
              <p className='mt-4 text-amber-300 text-sm'>
                No se pudo calcular el total convertido a ARS en este momento.
              </p>
            )}
            <div className='flex flex-wrap gap-2 mt-5'>
              <Button type='button' title='Depósito' buttonStyle={buttonStyle} onClick={() => openTransactionModal('deposit')} />
              <Button type='button' title='Retiro' buttonStyle={buttonStyle} onClick={() => openTransactionModal('withdrawal')} />
              <Button type='button' title='Eliminar wallet' buttonStyle='rounded-lg bg-red-500/90 border-red-600/95 text-slate-900 hover:font-bold my-2 py-1.5 px-3' onClick={handleDeleteWallet} disabled={submitting} />
            </div>
          </article>

          <article className='rounded-xl bg-slate-800 border border-slate-700 p-5'>
            <h3 className='text-lg font-semibold text-slate-100 mb-4'>Historial</h3>
            <div className='space-y-2'>
              {(selectedWallet.transactions || []).map((tx) => (
                <div key={tx.id} className='flex justify-between items-center border-b border-slate-700 py-2 text-sm'>
                  <div>
                    <p className='text-slate-200 capitalize'>{tx.type === 'deposit' ? 'Depósito' : 'Retiro'}</p>
                    <p className='text-slate-500'>{String(tx.date).slice(0, 10)}</p>
                  </div>
                  <p className={tx.type === 'deposit' ? 'text-green-400 font-medium' : 'text-red-400 font-medium'}>
                    {tx.type === 'deposit' ? '+' : '-'}{tx.currencyCode} {Number(tx.amount).toLocaleString('es-AR')}
                  </p>
                </div>
              ))}
              {(selectedWallet.transactions || []).length === 0 && (
                <p className='text-slate-400'>Sin movimientos todavía.</p>
              )}
            </div>
          </article>
        </section>
      )}

      <Modal header='Nueva wallet' onClick={() => setShowCreate(false)} className={showCreate ? 'fixed z-40 inset-0 overflow-y-auto bg-slate-950/50' : 'hidden'}>
        <form onSubmit={handleCreateWallet} className='md:w-1/2 mx-auto mt-4 mb-20 md:mb-4'>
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
          <Button type='submit' title={submitting ? 'Guardando...' : 'Crear wallet'} buttonStyle={buttonStyle} disabled={submitting} />
        </form>
      </Modal>

      <Modal header={transactionType === 'deposit' ? 'Registrar depósito' : 'Registrar retiro'} onClick={() => setShowTransaction(false)} className={showTransaction ? 'fixed z-40 inset-0 overflow-y-auto bg-slate-950/50' : 'hidden'}>
        <form onSubmit={handleTransaction} className='md:w-1/2 mx-auto mt-4 mb-20 md:mb-4'>
          <InputText label='Monto' inputId='tx-amount' type='number' value={amount} onChange={(e) => setAmount(e.target.value)} />
          <CurrencySelector currencies={currencies} value={currencyCode} onChange={(e) => setCurrencyCodeDirect(e.target.value as CurrencyCode)} />
          <Calendar label='Fecha' name='tx-date' value={date} onChange={(e) => setDate(e.target.value)} />
          <InputText label='Notas' inputId='tx-notes' value={notes} onChange={(e) => setNotes(e.target.value)} />
          <label className='flex items-center gap-2 text-sm text-slate-800 dark:text-slate-100 mb-4'>
            <input type='checkbox' checked={linkMonthlyFlow} onChange={(e) => setLinkMonthlyFlow(e.target.checked)} />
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
          <Button type='submit' title={submitting ? 'Guardando...' : 'Confirmar'} buttonStyle={buttonStyle} disabled={submitting} />
        </form>
      </Modal>

      <Modal header='Transferir entre wallets' onClick={() => setShowTransfer(false)} className={showTransfer ? 'fixed z-40 inset-0 overflow-y-auto bg-slate-950/50' : 'hidden'}>
        <form onSubmit={handleTransfer} className='md:w-1/2 mx-auto mt-4 mb-20 md:mb-4'>
          <Dropdown optionLabel='Wallet origen' name='from' value={fromWalletId} onChange={(e) => setFromWalletId(e.target.value)} options={wallets.map((w) => ({ id: w.id, name: w.name }))} />
          <Dropdown optionLabel='Wallet destino' name='to' value={toWalletId} onChange={(e) => setToWalletId(e.target.value)} options={wallets.map((w) => ({ id: w.id, name: w.name }))} />
          <InputText label='Monto' inputId='transfer-amount' type='number' value={amount} onChange={(e) => setAmount(e.target.value)} />
          <CurrencySelector currencies={currencies} value={currencyCode} onChange={(e) => setCurrencyCodeDirect(e.target.value as CurrencyCode)} />
          <Calendar label='Fecha' name='transfer-date' value={date} onChange={(e) => setDate(e.target.value)} />
          <label className='flex items-center gap-2 text-sm text-slate-800 dark:text-slate-100 mb-4'>
            <input type='checkbox' checked={linkMonthlyFlow} onChange={(e) => setLinkMonthlyFlow(e.target.checked)} />
            Vincular egreso + ingreso mensual
          </label>
          {linkMonthlyFlow && (
            <>
              <Dropdown optionLabel='Categoría egreso' name='cat-expense' value={categoryExpense} onChange={(e) => setCategoryExpense(e.target.value)} options={expenseCategories} />
              <Dropdown optionLabel='Categoría ingreso' name='cat-income' value={categoryIncome} onChange={(e) => setCategoryIncome(e.target.value)} options={incomeCategories} />
              <Dropdown optionLabel='Forma de pago' name='waytopay-transfer' value={wayToPay} onChange={(e) => setWayToPay(e.target.value)} options={payments} />
            </>
          )}
          <Button type='submit' title={submitting ? 'Transfiriendo...' : 'Confirmar transferencia'} buttonStyle={buttonStyle} disabled={submitting} />
        </form>
      </Modal>

      {(show.success || show.error) && (
        <Popups
          showMessage={show.success || show.error}
          message={message}
          className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'}
          onClick={() => setShow({ success: false, error: false })}
        />
      )}
      <div className='h-4 lg:hidden' />
    </main>
  )
}
