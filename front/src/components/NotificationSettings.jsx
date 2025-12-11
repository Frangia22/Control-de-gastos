import { usePushNotifications } from '../hooks/usePushNotifications'
import { Button } from './ButtonsTable'

export const NotificationSettings = () => {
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
      <div className='p-4 text-center text-gray-400'>
        <p>Tu navegador no soporta notificaciones push.</p>
      </div>
    )
  }

  return (
    <div className='bg-[#1a2c38] p-6 rounded-lg shadow-md flex-1'>
      <div className='flex flex-col mb-4'>
        <div className='flex flex-col'>
          <h3 className='text-lg font-semibold text-white mb-0'>Notificaciones y Alertas</h3>
          <p className='text-gray-400 text-sm'>
            Recibí alertas sobre tu presupuesto y gastos inusuales.
          </p>
        </div>
        <div className='flex items-center gap-2'>
          {loading && <span className='text-gray-400 animate-pulse'>Procesando...</span>}
          {!isSubscribed && (
            <Button
              onClick={requestPermission}
              disabled={loading}
              buttonStyle='px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-medium flex items-center gap-2'
              title='🔔 Activar Notificaciones'
            />
          )}

          {isSubscribed && (
            <div className='flex gap-2'>
              <Button
                onClick={sendTest}
                disabled={loading}
                buttonStyle='px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors text-sm'
                title='Probar'
              />
              <Button
                onClick={unsubscribe}
                disabled={loading}
                buttonStyle='px-4 py-2 bg-red-900/50 hover:bg-red-800/50 text-red-200 border border-red-800 rounded-md transition-colors font-medium text-sm'
                title='Desactivar'
              />
            </div>
          )}
        </div>
      </div>

      {isSubscribed && (
        <div className='flex items-center gap-2 text-green-400 text-sm bg-green-900/20 p-2 rounded'>
          <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M5 13l4 4L19 7' />
          </svg>
          Notificaciones activas
        </div>
      )}

      {error && (
        <div className='mt-2 p-2 bg-red-900/30 text-red-300 rounded text-sm'>
          {error}
        </div>
      )}

      {permission === 'denied' && (
        <div className='mt-2 p-2 bg-yellow-900/30 text-yellow-300 rounded text-sm'>
          ⚠️ Has bloqueado las notificaciones. Debes activarlas manualmente en la configuración de tu navegador.
        </div>
      )}
    </div>
  )
}
