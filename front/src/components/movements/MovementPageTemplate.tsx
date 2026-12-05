import { Popups } from '../Popups'
import { CurrencyChangeConfirm } from '../CurrencySelector'
import { ErrorState } from '../ui/ErrorState'
import { Button } from '../ui/Button'
import { useMovementPage } from '../../hooks/useMovementPage'
import { MovementForm } from './MovementForm'
import { MovementList } from './MovementList'
import { MovementSummary } from './MovementSummary'
import { formatMoney } from '../../helpers/movementFormat'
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
    totalsError,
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
    handleClearSearch,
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
    handleRetry,
    handleRetryTotals,
    dialogError,
    detailCurrency,
    highlightedIds,
    isFormValid
  } = page

  const isIncome = movementType === 'income'
  const pageDescription = isIncome
    ? 'Registrá y consultá tus ingresos en un solo lugar.'
    : 'Registrá y controlá tus egresos para mantener tu presupuesto al día.'
  const hasTotal = !totalsError && amountTotal !== null && amountTotal !== undefined
  const formattedTotal = hasTotal ? formatMoney(amountTotal, 'ARS') : '—'

  return (
    <div className='mx-auto w-full max-w-6xl space-y-6 overflow-x-hidden pb-24 lg:pb-6'>
      <header className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <h1 className='m-0 text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark sm:text-3xl'>{config.title}</h1>
          <p className='m-0 mt-2 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{pageDescription}</p>
        </div>
        {canCreate && (
          <Button
            type='button'
            className='fixed inset-x-4 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.75rem)] z-40 shadow-lg lg:static lg:inset-auto lg:z-auto lg:w-auto lg:shrink-0 lg:shadow-sm'
            onClick={() => setVisible(true)}
          >
            Agregar {config.singular}
          </Button>
        )}
      </header>

      <MovementSummary
        label={config.totalAmountLabel}
        value={formattedTotal}
        helper={totalsError ? 'No se pudo cargar el total.' : hasTotal ? 'Acumulado del período actual' : 'Sin cotización disponible para convertir'}
        count={Number(quantityTotal) || 0}
        loading={loadingCard}
        onRetry={totalsError ? handleRetryTotals : undefined}
      />

      {listError && (
        <ErrorState message={listError} onRetry={handleRetry} />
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
          submitError={dialogError}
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
        movementType={movementType}
        showStatusInDetail={config.showStatus}
        detailVisible={visibleDetail}
        detailAmount={amount}
        detailCurrency={detailCurrency}
        detailLabel={detail}
        detailDate={date}
        detailWayToPay={String(waytopay)}
        detailStatus={status}
        onViewDetail={handleViewDetail}
        onCloseDetail={() => setVisibleDetail(false)}
        onClearSearch={handleClearSearch}
        highlightedIds={highlightedIds}
        dialogError={dialogError}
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
