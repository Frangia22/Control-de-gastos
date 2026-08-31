import { ExpensesIcon, IncomesIcon } from '../../partials/Icons'
import { Popups } from '../Popups'
import { CurrencyChangeConfirm } from '../CurrencySelector'
import { ErrorState } from '../ui/ErrorState'
import { Button } from '../ui/Button'
import { useMovementPage } from '../../hooks/useMovementPage'
import { MovementForm } from './MovementForm'
import { MovementList } from './MovementList'
import { MovementSummaryCard } from './MovementSummaryCard'
import type { MovementType } from './movementConfig'

interface MovementPageTemplateProps {
  movementType: MovementType
}

export function MovementPageTemplate ({ movementType }: MovementPageTemplateProps) {
  const page = useMovementPage(movementType)
  const {
    config,
    amountTotal,
    quantityTotal,
    loadingCard,
    dataRow,
    totalPages,
    currentPage,
    loading,
    listError,
    visible,
    setVisible,
    visibleDetail,
    setVisibleDetail,
    show,
    setShow,
    message,
    amount,
    detail,
    date,
    waytopay,
    status,
    reference,
    category,
    showMoreOptions,
    setShowMoreOptions,
    errors,
    filteredCategories,
    payments,
    currencies,
    currencyCode,
    setCurrencyCode,
    showCurrencyConfirm,
    confirmCurrencyChange,
    cancelCurrencyChange,
    search,
    rows,
    typeForm,
    idMovement,
    canCreate,
    canEdit,
    handleSearch,
    handlePageChange,
    handleRowsChange,
    handleAmountChange,
    handleDetailChange,
    handleDateChange,
    handleWayToPayChange,
    handleStatusChange,
    handleReferenceChange,
    handleCategoryChange,
    clickCloseModal,
    handleSubmit,
    handleEdit,
    handleDelete,
    handleViewDetail,
    handleCloseDetail,
    isFormValid
  } = page

  const mobileIcon = movementType === 'income' ? <IncomesIcon /> : <ExpensesIcon />
  const isIncome = movementType === 'income'
  const pageDescription = isIncome
    ? 'Registrá y consultá tus ingresos en un solo lugar.'
    : 'Registrá y controlá tus egresos para mantener tu presupuesto al día.'
  const formattedTotal = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(Number(amountTotal) || 0)

  return (
    <div className='mx-auto w-full max-w-6xl space-y-6 overflow-x-hidden pb-24 lg:pb-6'>
      <header className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-sm font-medium text-ft-primary dark:text-ft-primary-dark'>Movimientos</p>
          <h1 className='mt-1 text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark sm:text-3xl'>{config.title}</h1>
          <p className='mt-2 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{pageDescription}</p>
        </div>
        {canCreate && (
          <Button type='button' className='w-full shrink-0 sm:w-auto' onClick={() => setVisible(true)}>
            Agregar {config.singular}
          </Button>
        )}
      </header>

      <section className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <MovementSummaryCard
          label={config.totalAmountLabel}
          value={formattedTotal}
          helper='Acumulado del período actual'
          icon={isIncome ? <IncomesIcon classIcon='h-6 w-6' /> : <ExpensesIcon classIcon='h-6 w-6' />}
          loading={loadingCard}
          tone={isIncome ? 'success' : 'danger'}
        />
        <MovementSummaryCard
          label={config.totalQuantityLabel}
          value={String(quantityTotal)}
          helper='Movimientos registrados'
          icon={isIncome ? <IncomesIcon classIcon='h-6 w-6' /> : <ExpensesIcon classIcon='h-6 w-6' />}
          loading={loadingCard}
          tone={isIncome ? 'success' : 'danger'}
        />
      </section>

      {listError && (
        <ErrorState message={listError} onRetry={() => page.setListError('')} />
      )}

      {visible && (
        <MovementForm
          visible={visible}
          isEdit={typeForm.edit}
          movementLabel={config.singular}
          amount={amount}
          detail={detail}
          date={date}
          waytopay={waytopay}
          status={status}
          reference={reference}
          category={category}
          showStatus={config.showStatus}
          showMoreOptions={showMoreOptions}
          errors={errors}
          categories={filteredCategories}
          payments={payments}
          currencies={currencies}
          currencyCode={currencyCode}
          onAmountChange={handleAmountChange}
          onDetailChange={handleDetailChange}
          onDateChange={handleDateChange}
          onWayToPayChange={handleWayToPayChange}
          onStatusChange={handleStatusChange}
          onReferenceChange={handleReferenceChange}
          onCategoryChange={handleCategoryChange}
          onCurrencyChange={(event) => setCurrencyCode(event.target.value)}
          onToggleMoreOptions={() => setShowMoreOptions(!showMoreOptions)}
          onClose={clickCloseModal}
          onSubmit={handleSubmit}
          isValid={isFormValid()}
        />
      )}

      <CurrencyChangeConfirm
        visible={showCurrencyConfirm}
        onConfirm={confirmCurrencyChange}
        onCancel={cancelCurrencyChange}
      />

      <MovementList
        title={config.title}
        headers={config.headers}
        dataRow={dataRow}
        loading={loading}
        searchValue={search}
        onSearchChange={handleSearch}
        rows={rows}
        onRowsChange={handleRowsChange}
        totalPages={totalPages}
        currentPage={currentPage}
        onPageChange={handlePageChange}
        canEdit={Boolean(canEdit)}
        onEdit={handleEdit}
        onDelete={handleDelete}
        mobileIcon={mobileIcon}
        iconBgClass={config.iconBgClass}
        showStatusInDetail={config.showStatus}
        detailVisible={visibleDetail}
        detailAmount={amount}
        detailLabel={detail}
        detailDate={date}
        detailWayToPay={String(waytopay)}
        detailStatus={status}
        onViewDetail={handleViewDetail}
        onCloseDetail={() => setVisibleDetail(false)}
        onDetailBackdropClick={handleCloseDetail}
        onDetailEdit={canEdit ? () => handleEdit(Number(idMovement)) : undefined}
        onDetailDelete={canEdit ? () => handleDelete(Number(idMovement)) : undefined}
      />

      {show.success || show.error
        ? (
          <Popups
            showMessage={show.success || show.error}
            message={message}
            className={show.error ? 'bg-ft-danger/80 text-ft-text-dark' : 'bg-ft-success/80 text-ft-text-dark'}
            onClick={() => setShow({ error: false, success: false })}
          />
          )
        : null}
    </div>
  )
}
