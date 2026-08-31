import { usePushNotifications } from '../hooks/usePushNotifications'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

export function NotificationSettings () {
  const {
    isSupported,
    isSubscribed,
    permission,
    loading,
    error,
    requestPermission,
    unsubscribe,
    sendTest
  } = usePushNotifications()

  if (!isSupported) {
    return (
      <Card className='flex h-full flex-col justify-center p-4 text-center'>
        <p className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Tu navegador no soporta notificaciones push.
        </p>
      </Card>
    )
  }

  return (
    <Card className='flex h-full flex-col p-4'>
      <div className='flex flex-1 flex-col gap-4'>
        <div>
          <h2 className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>Notificaciones y alertas</h2>
          <p className='mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            Recibí alertas sobre tu presupuesto y gastos inusuales.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          {loading && (
            <span className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark' aria-live='polite'>
              Procesando…
            </span>
          )}
          {!isSubscribed && (
            <Button type='button' onClick={requestPermission} disabled={loading}>
              Activar notificaciones
            </Button>
          )}
          {isSubscribed && (
            <>
              <Button type='button' variant='secondary' onClick={sendTest} disabled={loading}>
                Probar
              </Button>
              <Button type='button' variant='destructive' onClick={unsubscribe} disabled={loading}>
                Desactivar
              </Button>
            </>
          )}
        </div>
      </div>

      {isSubscribed && (
        <p className='mt-4 flex items-center gap-2 rounded-ft-md bg-ft-success/15 px-3 py-2 text-sm text-ft-success dark:bg-ft-success-dark/20 dark:text-ft-success-dark'>
          <span aria-hidden='true'>✓</span>
          Notificaciones activas
        </p>
      )}

      {error && (
        <p className='mt-3 rounded-ft-md bg-ft-danger/15 px-3 py-2 text-sm text-ft-danger dark:text-ft-danger-dark' role='alert'>
          {error}
        </p>
      )}

      {permission === 'denied' && (
        <p className='mt-3 rounded-ft-md bg-ft-warning/15 px-3 py-2 text-sm text-ft-text dark:text-ft-text-dark' role='status'>
          Bloqueaste las notificaciones. Activálas manualmente en la configuración del navegador.
        </p>
      )}
    </Card>
  )
}
