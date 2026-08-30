import { useMcpConnections } from '../hooks/useMcpConnections'
import type { McpConnection } from '../types'

export default function AiConnections () {
  const { connections, loading, error, revoke } = useMcpConnections()

  const handleRevoke = async (id: number) => {
    if (!window.confirm('¿Revocar esta conexión de IA?')) return
    await revoke(id)
  }

  return (
    <section className='mx-4 md:mx-auto max-w-3xl py-8'>
      <header className='mb-6'>
        <h1 className='text-2xl font-semibold text-slate-900 dark:text-slate-50'>Conexiones de IA</h1>
        <p className='mt-2 text-sm text-slate-600 dark:text-slate-300'>
          Gestioná los clientes externos autorizados para consultar y registrar operaciones vía MCP.
        </p>
      </header>

      {loading && <p className='text-slate-600 dark:text-slate-300'>Cargando conexiones...</p>}
      {error && <p className='text-red-600' role='alert'>{error}</p>}

      {!loading && connections.length === 0 && (
        <div className='rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center'>
          <p className='text-slate-700 dark:text-slate-200'>No tenés conexiones de IA activas.</p>
          <p className='mt-2 text-sm text-slate-500'>Conectá ChatGPT, Claude Desktop, Cursor u OpenCode desde su configuración MCP.</p>
        </div>
      )}

      {connections.length > 0 && (
        <div className='overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700'>
          <table className='min-w-full text-left text-sm'>
            <thead className='bg-slate-50 dark:bg-slate-800'>
              <tr>
                <th className='px-4 py-3 font-medium'>Cliente</th>
                <th className='px-4 py-3 font-medium'>Conectado</th>
                <th className='px-4 py-3 font-medium'>Acción</th>
              </tr>
            </thead>
            <tbody>
              {connections.map((connection: McpConnection) => (
                <tr key={connection.id} className='border-t border-slate-200 dark:border-slate-700'>
                  <td className='px-4 py-3'>{connection.clientLabel}</td>
                  <td className='px-4 py-3'>{new Date(connection.createdAt).toLocaleString('es-AR')}</td>
                  <td className='px-4 py-3'>
                    <button
                      type='button'
                      className='rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700'
                      onClick={() => handleRevoke(connection.id)}
                    >
                      Revocar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
