import { useContext, useMemo, useState, type FormEvent } from 'react'
import { useMcpConnections } from '../hooks/useMcpConnections'
import { buildOAuthAuthorizeUrl } from '../services/mcpConnections'
import { AuthContext } from '../context/useAuth'
import { formatPatSuffix } from '../utils/mcpConnectionDisplay'
import type { McpConnectionItem } from '../hooks/useMcpConnections'

type WizardTab = 'oauth' | 'pat'

export default function AiConnections () {
  const { token } = useContext(AuthContext)
  const { connections, setup, loading, error, revoke, createPat } = useMcpConnections()
  const [tab, setTab] = useState<WizardTab>('oauth')
  const [selectedClientId, setSelectedClientId] = useState('cursor-desktop')
  const [patLabel, setPatLabel] = useState('')
  const [creatingPat, setCreatingPat] = useState(false)
  const [createdPat, setCreatedPat] = useState<{ token: string; label: string } | null>(null)
  const [actionError, setActionError] = useState('')

  const selectedClient = useMemo(
    () => setup?.clients.find((client) => client.clientId === selectedClientId),
    [setup, selectedClientId]
  )

  const patExample = useMemo(() => {
    if (!setup || !createdPat) return ''
    return JSON.stringify({
      mcpServers: {
        'finance-tracking': {
          url: setup.mcpUrl,
          headers: { Authorization: `Bearer ${createdPat.token}` }
        }
      }
    }, null, 2)
  }, [setup, createdPat])

  const handleConnectOAuth = () => {
    setActionError('')
    const url = buildOAuthAuthorizeUrl(selectedClientId, token)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleCreatePat = async (event: FormEvent) => {
    event.preventDefault()
    if (!patLabel.trim()) {
      setActionError('Ingresá una etiqueta para el token.')
      return
    }
    setCreatingPat(true)
    setActionError('')
    try {
      const created = await createPat(patLabel.trim())
      setCreatedPat({ token: created.token, label: created.label })
      setPatLabel('')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo crear el token.')
    } finally {
      setCreatingPat(false)
    }
  }

  const handleRevoke = async (item: McpConnectionItem) => {
    const label = item.connectionType === 'oauth'
      ? (item as { clientLabel: string }).clientLabel
      : item.label
    if (!window.confirm(`¿Revocar «${label}»?`)) return
    await revoke(item)
  }

  const connectionLabel = (item: McpConnectionItem) => {
    if (item.connectionType === 'oauth') return item.clientLabel
    return `${item.label} (…${formatPatSuffix(item.tokenPrefix)})`
  }

  const faqItems = [
    { symptom: '401 en MCP', cause: 'Token inválido o revocado', fix: 'Generá un token nuevo o reconectá con OAuth desde esta pantalla.' },
    { symptom: 'Consent sin avanzar', cause: 'Sesión web expirada', fix: 'Cerrá sesión, volvé a iniciar sesión y repetí Conectar.' },
    { symptom: 'Cursor no encuentra el servidor', cause: 'URL incorrecta en mcp.json', fix: `Usá ${setup?.mcpUrl || 'la URL de setup'} exactamente como aparece en el ejemplo.` }
  ]

  return (
    <section className='mx-4 md:mx-auto max-w-3xl py-8'>
      <header className='mb-6'>
        <h1 className='text-2xl font-semibold text-slate-900 dark:text-slate-50'>Conexiones de IA</h1>
        <p className='mt-2 text-sm text-slate-600 dark:text-slate-300'>
          Conectá tu asistente en pocos pasos. Elegí OAuth desde la web o un token de acceso personal para clientes locales como Cursor.
        </p>
      </header>

      <div className='mb-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/40 p-4 md:p-6'>
        <div className='mb-4 flex gap-2' role='tablist' aria-label='Método de conexión'>
          <button
            type='button'
            role='tab'
            aria-selected={tab === 'oauth'}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'oauth' ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
            onClick={() => setTab('oauth')}
          >
            Conectar con OAuth
          </button>
          <button
            type='button'
            role='tab'
            aria-selected={tab === 'pat'}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'pat' ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}
            onClick={() => setTab('pat')}
          >
            Token de acceso
          </button>
        </div>

        {tab === 'oauth' && (
          <div role='tabpanel' className='space-y-4'>
            <p className='text-sm text-slate-600 dark:text-slate-300'>
              Autorizá el cliente desde el navegador. Al finalizar verás una página de confirmación.
            </p>
            <label className='block text-sm font-medium text-slate-700 dark:text-slate-200' htmlFor='client-select'>
              Cliente
            </label>
            <select
              id='client-select'
              className='w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm'
              value={selectedClientId}
              onChange={(event) => setSelectedClientId(event.target.value)}
            >
              {(setup?.clients || []).map((client) => (
                <option key={client.clientId} value={client.clientId}>{client.label}</option>
              ))}
            </select>
            <button
              type='button'
              className='rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600'
              onClick={handleConnectOAuth}
            >
              Conectar {selectedClient?.label || 'cliente'}
            </button>
          </div>
        )}

        {tab === 'pat' && (
          <div role='tabpanel' className='space-y-4'>
            <p className='text-sm text-slate-600 dark:text-slate-300'>
              Ideal para Cursor local. El token no expira; podés revocarlo cuando quieras. Máximo 5 tokens activos.
            </p>
            <form onSubmit={handleCreatePat} className='flex flex-col gap-3 sm:flex-row'>
              <input
                type='text'
                value={patLabel}
                onChange={(event) => setPatLabel(event.target.value)}
                placeholder='Ej: Notebook Cursor'
                className='flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm'
                maxLength={64}
              />
              <button
                type='submit'
                disabled={creatingPat}
                className='rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-600 disabled:opacity-50'
              >
                {creatingPat ? 'Generando…' : 'Generar token'}
              </button>
            </form>

            {createdPat && (
              <div className='rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-700 p-4 space-y-3'>
                <p className='text-sm font-medium text-amber-900 dark:text-amber-100'>
                  Copiá el token ahora. No se volverá a mostrar.
                </p>
                <code className='block overflow-x-auto rounded bg-slate-900 text-green-300 p-3 text-xs'>{createdPat.token}</code>
                <p className='text-sm text-slate-700 dark:text-slate-200'>Ejemplo para <code>.cursor/mcp.json</code>:</p>
                <pre className='overflow-x-auto rounded bg-slate-900 text-slate-100 p-3 text-xs'>{patExample}</pre>
              </div>
            )}
          </div>
        )}

        {actionError && <p className='mt-3 text-sm text-red-600' role='alert'>{actionError}</p>}
      </div>

      <section className='mb-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 p-4 md:p-6' aria-labelledby='test-connection-heading'>
        <h2 id='test-connection-heading' className='text-lg font-semibold text-slate-900 dark:text-slate-50'>
          Probar conexión
        </h2>
        <p className='mt-2 text-sm text-slate-600 dark:text-slate-300'>
          Una vez conectado tu cliente de IA, pedile en el chat algo como:
        </p>
        <ul className='mt-3 list-disc pl-5 text-sm text-slate-700 dark:text-slate-200 space-y-1'>
          <li><strong>«Listá mis últimos movimientos»</strong> — usa la tool <code className='text-xs'>listMovements</code></li>
          <li><strong>«¿Cuánto gasté este mes?»</strong> — usa <code className='text-xs'>getMonthlySummary</code></li>
          <li><strong>«¿Cuánto tengo ahorrado?»</strong> — usa <code className='text-xs'>getSavingsTotal</code></li>
        </ul>
        <p className='mt-3 text-sm text-slate-600 dark:text-slate-300'>
          Si la respuesta llega con datos de tu cuenta, la conexión MCP está funcionando.
        </p>

        <h3 className='mt-6 text-sm font-semibold text-slate-800 dark:text-slate-100'>Errores frecuentes</h3>
        <div className='mt-2 overflow-x-auto'>
          <table className='min-w-full text-left text-xs md:text-sm'>
            <thead>
              <tr className='border-b border-slate-200 dark:border-slate-700'>
                <th className='py-2 pr-4 font-medium'>Síntoma</th>
                <th className='py-2 pr-4 font-medium'>Causa</th>
                <th className='py-2 font-medium'>Qué hacer</th>
              </tr>
            </thead>
            <tbody>
              {faqItems.map((item) => (
                <tr key={item.symptom} className='border-b border-slate-100 dark:border-slate-800'>
                  <td className='py-2 pr-4'>{item.symptom}</td>
                  <td className='py-2 pr-4'>{item.cause}</td>
                  <td className='py-2'>{item.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {loading && <p className='text-slate-600 dark:text-slate-300'>Cargando conexiones...</p>}
      {error && <p className='text-red-600' role='alert'>{error}</p>}

      {!loading && connections.length === 0 && (
        <div className='rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center'>
          <p className='text-slate-700 dark:text-slate-200'>No tenés conexiones activas.</p>
          <p className='mt-2 text-sm text-slate-500'>Usá el asistente de arriba para conectar tu primer cliente.</p>
        </div>
      )}

      {connections.length > 0 && (
        <div className='overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700'>
          <table className='min-w-full text-left text-sm'>
            <thead className='bg-slate-50 dark:bg-slate-800'>
              <tr>
                <th className='px-4 py-3 font-medium'>Conexión</th>
                <th className='px-4 py-3 font-medium'>Tipo</th>
                <th className='px-4 py-3 font-medium'>Creada</th>
                <th className='px-4 py-3 font-medium'>Acción</th>
              </tr>
            </thead>
            <tbody>
              {connections.map((connection) => (
                <tr key={`${connection.connectionType}-${connection.id}`} className='border-t border-slate-200 dark:border-slate-700'>
                  <td className='px-4 py-3'>{connectionLabel(connection)}</td>
                  <td className='px-4 py-3'>{connection.connectionType === 'oauth' ? 'OAuth' : 'Token'}</td>
                  <td className='px-4 py-3'>{new Date(connection.createdAt).toLocaleString('es-AR')}</td>
                  <td className='px-4 py-3'>
                    <button
                      type='button'
                      className='rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700'
                      onClick={() => handleRevoke(connection)}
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
