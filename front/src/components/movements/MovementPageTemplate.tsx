import { ExpensesIcon, IncomesIcon } from '../../partials/Icons'
import { Card as SummaryCard } from '../Card'
import { Popups } from '../Popups'
import { CurrencyChangeConfirm } from '../CurrencySelector'
import { ErrorState } from '../ui/ErrorState'
import { Button } from '../ui/Button'
import { useMovementPage } from '../../hooks/useMovementPage'
import { MovementForm } from './MovementForm'
import { MovementList } from './MovementList'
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

  return (
    <div className='mx-auto w-full max-w-6xl space-y-4 overflow-x-hidden pb-24 lg:pb-6'>
      <section className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <SummaryCard loading={loadingCard} title={config.totalAmountLabel} amount={amountTotal} />
        <SummaryCard loading={loadingCard} title={config.totalQuantityLabel} quanty={quantityTotal} />
      </section>

      {listError && (
        <ErrorState message={listError} onRetry={() => page.setListError('')} />
      )}

      {canCreate && (
        <div>
          <Button type='button' onClick={() => setVisible(true)}>
            Agregar {config.singular}
          </Button>
        </div>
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
