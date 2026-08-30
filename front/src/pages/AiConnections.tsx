import { useContext, useMemo, useState, type FormEvent } from 'react'
import { OnboardingChecklist } from '../components/ai-connections/OnboardingChecklist'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { Tabs } from '../components/ui/Tabs'
import { AuthContext } from '../context/useAuth'
import { useAiConnectionsOnboarding } from '../hooks/useAiConnectionsOnboarding'
import { useMcpConnections, type McpConnectionItem } from '../hooks/useMcpConnections'
import { buildOAuthAuthorizeUrl } from '../services/mcpConnections'
import { formatPatSuffix } from '../utils/mcpConnectionDisplay'

export default function AiConnections () {
  const { token } = useContext(AuthContext)
  const { connections, setup, loading, error, revoke, createPat } = useMcpConnections()
  const { visible, dismissed, steps, dismiss, showAgain } = useAiConnectionsOnboarding(connections)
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

  const tabItems = [
    {
      id: 'oauth',
      label: 'Conectar con OAuth',
      panel: (
        <div className='space-y-4'>
          <p className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            Autorizá el cliente desde el navegador. Al finalizar verás una página de confirmación.
          </p>
          <label className='block text-sm font-medium text-ft-text dark:text-ft-text-dark' htmlFor='client-select'>
            Cliente
          </label>
          <select
            id='client-select'
            className='w-full rounded-ft-lg border border-ft-border bg-ft-surface px-3 py-2 text-sm dark:border-ft-border-dark dark:bg-ft-surface-dark'
            value={selectedClientId}
            onChange={(event) => setSelectedClientId(event.target.value)}
          >
            {(setup?.clients || []).map((client) => (
              <option key={client.clientId} value={client.clientId}>{client.label}</option>
            ))}
          </select>
          <Button type='button' onClick={handleConnectOAuth}>
            Conectar {selectedClient?.label || 'cliente'}
          </Button>
        </div>
      )
    },
    {
      id: 'pat',
      label: 'Token de acceso',
      panel: (
        <div className='space-y-4'>
          <p className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            Ideal para Cursor local. El token no expira; podés revocarlo cuando quieras. Máximo 5 tokens activos.
          </p>
          <form onSubmit={handleCreatePat} className='flex flex-col gap-3 sm:flex-row'>
            <input
              type='text'
              value={patLabel}
              onChange={(event) => setPatLabel(event.target.value)}
              placeholder='Ej: Notebook Cursor'
              className='min-h-touch flex-1 rounded-ft-lg border border-ft-border bg-ft-surface px-3 py-2 text-sm dark:border-ft-border-dark dark:bg-ft-surface-dark'
              maxLength={64}
            />
            <Button type='submit' disabled={creatingPat}>
              {creatingPat ? 'Generando…' : 'Generar token'}
            </Button>
          </form>

          {createdPat && (
            <div className='space-y-3 rounded-ft-lg border border-ft-warning/40 bg-ft-warning/10 p-4'>
              <p className='text-sm font-medium text-ft-text dark:text-ft-text-dark'>
                Copiá el token ahora. No se volverá a mostrar.
              </p>
              <code className='block overflow-x-auto rounded-ft-md bg-ft-surface-muted p-3 text-xs text-ft-success dark:bg-ft-surface-muted-dark dark:text-ft-success-dark'>{createdPat.token}</code>
              <p className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Ejemplo para <code>.cursor/mcp.json</code>:</p>
              <pre className='overflow-x-auto rounded-ft-md bg-ft-surface-muted p-3 text-xs text-ft-text dark:bg-ft-surface-muted-dark dark:text-ft-text-dark'>{patExample}</pre>
            </div>
          )}
        </div>
      )
    }
  ]

  return (
    <section className='mx-auto max-w-3xl px-4 py-8'>
      <header className='mb-6'>
        <h1 className='text-2xl font-semibold text-ft-text dark:text-ft-text-dark'>Conexiones de IA</h1>
        <p className='mt-2 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Conectá tu asistente en pocos pasos. Elegí OAuth desde la web o un token de acceso personal para clientes locales como Cursor.
        </p>
      </header>

      <OnboardingChecklist
        visible={visible}
        dismissed={dismissed}
        steps={steps}
        onDismiss={dismiss}
        onShowAgain={showAgain}
      />

      <Card className='mb-8 p-4 md:p-6'>
        <Tabs items={tabItems} defaultTabId='oauth' ariaLabel='Método de conexión' />
        {actionError && <p className='mt-3 text-sm text-ft-danger dark:text-ft-danger-dark' role='alert'>{actionError}</p>}
      </Card>

      <Card className='mb-8 p-4 md:p-6' aria-labelledby='test-connection-heading'>
        <h2 id='test-connection-heading' className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
          Probar conexión
        </h2>
        <p className='mt-2 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Una vez conectado tu cliente de IA, pedile en el chat algo como:
        </p>
        <ul className='mt-3 list-disc space-y-1 pl-5 text-sm text-ft-text dark:text-ft-text-dark'>
          <li><strong>«Listá mis últimos movimientos»</strong> — usa la tool <code className='text-xs'>listMovements</code></li>
          <li><strong>«¿Cuánto gasté este mes?»</strong> — usa <code className='text-xs'>getMonthlySummary</code></li>
          <li><strong>«¿Cuánto tengo ahorrado?»</strong> — usa <code className='text-xs'>getSavingsTotal</code></li>
        </ul>
        <p className='mt-3 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Si la respuesta llega con datos de tu cuenta, la conexión MCP está funcionando.
        </p>

        <h3 className='mt-6 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>Errores frecuentes</h3>
        <div className='mt-2 overflow-x-auto'>
          <table className='min-w-full text-left text-xs md:text-sm'>
            <thead>
              <tr className='border-b border-ft-border dark:border-ft-border-dark'>
                <th className='py-2 pr-4 font-medium'>Síntoma</th>
                <th className='py-2 pr-4 font-medium'>Causa</th>
                <th className='py-2 font-medium'>Qué hacer</th>
              </tr>
            </thead>
            <tbody>
              {faqItems.map((item) => (
                <tr key={item.symptom} className='border-b border-ft-border/60 dark:border-ft-border-dark/60'>
                  <td className='py-2 pr-4'>{item.symptom}</td>
                  <td className='py-2 pr-4'>{item.cause}</td>
                  <td className='py-2'>{item.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {loading && <LoadingSkeleton lines={4} />}
      {error && <ErrorState message={error} />}

      {!loading && connections.length === 0 && (
        <EmptyState
          title='No tenés conexiones activas'
          description='Usá el asistente de arriba para conectar tu primer cliente.'
        />
      )}

      {connections.length > 0 && (
        <div className='overflow-x-auto rounded-ft-xl border border-ft-border dark:border-ft-border-dark'>
          <table className='min-w-full text-left text-sm'>
            <thead className='bg-ft-surface-muted dark:bg-ft-surface-muted-dark'>
              <tr>
                <th className='px-4 py-3 font-medium'>Conexión</th>
                <th className='px-4 py-3 font-medium'>Tipo</th>
                <th className='px-4 py-3 font-medium'>Creada</th>
                <th className='px-4 py-3 font-medium'>Acción</th>
              </tr>
            </thead>
            <tbody>
              {connections.map((connection) => (
                <tr key={`${connection.connectionType}-${connection.id}`} className='border-t border-ft-border dark:border-ft-border-dark'>
                  <td className='px-4 py-3'>{connectionLabel(connection)}</td>
                  <td className='px-4 py-3'>{connection.connectionType === 'oauth' ? 'OAuth' : 'Token'}</td>
                  <td className='px-4 py-3'>{new Date(connection.createdAt).toLocaleString('es-AR')}</td>
                  <td className='px-4 py-3'>
                    <Button variant='secondary' className='!border-ft-danger/40 !text-ft-danger dark:!text-ft-danger-dark' onClick={() => handleRevoke(connection)}>
                      Revocar
                    </Button>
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
