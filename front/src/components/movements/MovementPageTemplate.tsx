import './movements.css'
import { Popups } from '../Popups'
import { CurrencyChangeConfirm } from '../CurrencySelector'
import { ErrorState } from '../ui/ErrorState'
import { FloatingAction, PageContainer, PageHeader } from '../ui/PageLayout'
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
    <PageContainer className={'movement-page movement-' + movementType}>
      <PageHeader
        title={config.title}
        description={pageDescription}
        action={canCreate && (
          <FloatingAction onClick={() => setVisible(true)}>
            Agregar {config.singular}
          </FloatingAction>
        )}
      />

      <MovementSummary
        movementType={movementType}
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
            tone={show.error ? 'error' : 'success'}
            onClick={() => setShow({ error: false, success: false })}
          />
          )
        : null}
    </PageContainer>
  )
}
