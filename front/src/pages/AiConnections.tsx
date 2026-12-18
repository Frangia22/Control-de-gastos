import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { OnboardingChecklist } from '../components/ai-connections/OnboardingChecklist'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ConfirmSheet } from '../components/ui/ConfirmSheet'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { PageContainer, PageHeader } from '../components/ui/PageLayout'
import { Tabs } from '../components/ui/Tabs'
import { useAiConnectionsOnboarding } from '../hooks/useAiConnectionsOnboarding'
import { useMcpConnections, type McpConnectionItem } from '../hooks/useMcpConnections'
import { formatPatSuffix } from '../utils/mcpConnectionDisplay'

export default function AiConnections () {
  const { connections, setup, loading, error, refresh, revoke, createPat } = useMcpConnections()
  const [pendingRevoke, setPendingRevoke] = useState<McpConnectionItem | null>(null)
  const { visible, dismissed, steps, dismiss, showAgain } = useAiConnectionsOnboarding(connections)
  const [selectedClientId, setSelectedClientId] = useState('')
  const [patLabel, setPatLabel] = useState('')
  const [creatingPat, setCreatingPat] = useState(false)
  const [createdPat, setCreatedPat] = useState<{ token: string; label: string } | null>(null)
  const [actionError, setActionError] = useState('')

  const selectedClient = useMemo(
    () => setup?.clients.find((client) => client.clientId === selectedClientId),
    [setup, selectedClientId]
  )

  useEffect(() => {
    if (!setup?.clients.length) return
    if (setup.clients.some((client) => client.clientId === selectedClientId)) return
    setSelectedClientId(setup.clients[0].clientId)
  }, [setup, selectedClientId])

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

  const revokeLabel = (item: McpConnectionItem) => item.connectionType === 'oauth'
    ? (item as { clientLabel: string }).clientLabel
    : item.label

  const handleConfirmRevoke = async () => {
    const item = pendingRevoke
    if (!item) return
    setPendingRevoke(null)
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
        <div className='space-y-5'>
          <p className='m-0 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            El asistente abre el navegador y pide autorización. Grok y Cursor se conectan con el token personal: esta pantalla no puede entregarles un token.
          </p>
          <p className='m-0 break-all rounded-ft-lg bg-ft-surface-muted p-3 font-mono text-xs dark:bg-ft-surface-muted-dark text-ft-text dark:text-ft-text-dark'>{setup?.mcpUrl}</p>
          {setup?.clients?.length ? (
            <fieldset className='m-0 space-y-2 border-0 p-0'>
              <legend className='text-sm font-semibold text-ft-text dark:text-ft-text-dark'>Cliente</legend>
              {setup.clients.map((client) => (
                <label
                  key={client.clientId}
                  className='flex min-h-touch items-center gap-3 rounded-ft-lg border has-[:checked]:border-ft-primary dark:has-[:checked]:border-ft-primary-dark border-ft-border bg-ft-surface px-3 py-2 text-sm text-ft-text dark:border-ft-border-dark dark:bg-ft-surface-dark dark:text-ft-text-dark'
                >
                  <input
                    type='radio'
                    name='oauth-client'
                    value={client.clientId}
                    checked={selectedClientId === client.clientId}
                    onChange={() => setSelectedClientId(client.clientId)}
                  />
                  {client.label}
                </label>
              ))}
              <p className='m-0 text-sm text-ft-text dark:text-ft-text-dark'>
                Iniciá la conexión desde {selectedClient?.label}. Identificador: {selectedClient?.clientId}.
              </p>
            </fieldset>
          ) : (
            <p className='m-0 text-sm text-ft-text dark:text-ft-text-dark'>
              No hay clientes OAuth cargados. Corré el seeder de clientes OAuth.
            </p>
          )}
        </div>
      )
    },
    {
      id: 'pat',
      label: 'Token de acceso',
      panel: (
        <div className='space-y-4'>
          <p className='m-0 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            Ideal para Cursor local y para Grok. El token no expira; podés revocarlo cuando quieras. Máximo 5 tokens activos.
          </p>
          <div className='space-y-2 rounded-ft-lg border border-ft-border p-4 dark:border-ft-border-dark'>
            <h3 className='m-0 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>Grok</h3>
            <p className='m-0 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
              Creá un conector personalizado con esta URL y este header. No hace falta OAuth ni otro header.
            </p>
            <dl className='space-y-2 text-sm'>
              <div>
                <dt className='m-0 font-medium text-ft-text dark:text-ft-text-dark'>URL</dt>
                <dd className='m-0 mt-1 overflow-x-auto font-mono text-xs text-ft-text dark:text-ft-text-dark'>{setup?.mcpUrl}</dd>
              </div>
              <div>
                <dt className='m-0 font-medium text-ft-text dark:text-ft-text-dark'>Header</dt>
                <dd className='m-0 mt-1 overflow-x-auto font-mono text-xs text-ft-text dark:text-ft-text-dark'>
                  Authorization: Bearer {createdPat?.token || 'ft_pat_…'}
                </dd>
              </div>
            </dl>
          </div>
          <form onSubmit={handleCreatePat} className='space-y-2'>
            <label className='block text-sm font-semibold text-ft-text dark:text-ft-text-dark' htmlFor='pat-label'>
              Nombre del token
            </label>
            <div className='flex flex-col gap-3 sm:flex-row'>
              <input
                id='pat-label'
                type='text'
                value={patLabel}
                onChange={(event) => setPatLabel(event.target.value)}
                placeholder='Ej: Notebook Cursor'
                className='min-h-touch flex-1 rounded-ft-lg border border-ft-border bg-ft-surface px-3 py-2 text-sm shadow-sm dark:border-ft-border-dark dark:bg-ft-surface-dark'
                maxLength={64}
              />
              <Button type='submit' className='w-full sm:w-auto' disabled={creatingPat}>
              {creatingPat ? 'Generando…' : 'Generar token'}
              </Button>
            </div>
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
    <PageContainer width='4xl'>
      <PageHeader
        title='Conexiones de IA'
        description='Conectá tu asistente en pocos pasos. Elegí OAuth desde la web o un token de acceso personal para clientes locales como Cursor.'
      />

      <OnboardingChecklist
        visible={visible}
        dismissed={dismissed}
        steps={steps}
        onDismiss={dismiss}
        onShowAgain={showAgain}
      />

      <Card className='p-5 md:p-6'>
        <div className='mb-5'>
          <h2 className='m-0 text-lg font-semibold tracking-tight text-ft-text dark:text-ft-text-dark'>Elegí cómo conectar tu asistente</h2>
          <p className='mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Podés autorizar desde el navegador o generar un token para un cliente local.</p>
        </div>
        <Tabs items={tabItems} defaultTabId='pat' ariaLabel='Método de conexión' />
        {actionError && <p className='mt-3 text-sm text-ft-danger dark:text-ft-danger-dark' role='alert'>{actionError}</p>}
      </Card>

      <Card className='p-5 md:p-6' aria-labelledby='test-connection-heading'>
        <h2 id='test-connection-heading' className='m-0 text-lg font-semibold tracking-tight text-ft-text dark:text-ft-text-dark'>
          Probar conexión
        </h2>
        <p className='mt-2 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Una vez conectado tu cliente de IA, pedile en el chat algo como:
        </p>
        <ul className='mt-3 list-disc space-y-1 pl-5 text-sm text-ft-text dark:text-ft-text-dark'>
          <li><strong>«Listá mis últimos movimientos»</strong> — usa la tool <code className='text-xs'>listMovements</code></li>
          <li><strong>«¿Cuánto gasté este mes?»</strong> — usa <code className='text-xs'>getMonthlySummary</code></li>
          <li><strong>«¿Cuánto gasté en noviembre?»</strong> — el mismo resumen, con el mes y el año</li>
          <li><strong>«¿Cuánto tengo ahorrado?»</strong> — usa <code className='text-xs'>getSavingsTotal</code></li>
        </ul>
        <p className='mt-3 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
          Si la respuesta llega con datos de tu cuenta, la conexión MCP está funcionando.
        </p>

        <h3 className='mt-6 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>Errores frecuentes</h3>
        <div className='mt-3 overflow-x-auto rounded-ft-lg border border-ft-border dark:border-ft-border-dark'>
          <table className='min-w-full text-left text-sm'>
            <thead className='bg-ft-surface-muted dark:bg-ft-surface-muted-dark'>
              <tr>
                <th className='px-4 py-3 font-semibold text-ft-text dark:text-ft-text-dark'>Síntoma</th>
                <th className='px-4 py-3 font-semibold text-ft-text dark:text-ft-text-dark'>Causa</th>
                <th className='px-4 py-3 font-semibold text-ft-text dark:text-ft-text-dark'>Qué hacer</th>
              </tr>
            </thead>
            <tbody>
              {faqItems.map((item) => (
                <tr key={item.symptom} className='border-t border-ft-border dark:border-ft-border-dark'>
                  <td className='whitespace-nowrap px-4 py-3 font-medium text-ft-text dark:text-ft-text-dark'>{item.symptom}</td>
                  <td className='px-4 py-3 text-ft-text-muted dark:text-ft-text-muted-dark'>{item.cause}</td>
                  <td className='min-w-64 px-4 py-3 text-ft-text dark:text-ft-text-dark'>{item.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {loading && <LoadingSkeleton lines={4} />}
      {error && <ErrorState message={error} onRetry={refresh} />}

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
                    <Button variant='destructive' onClick={() => setPendingRevoke(connection)}>
                      Revocar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmSheet
        open={pendingRevoke !== null}
        title='Revocar conexión'
        message={pendingRevoke ? `¿Revocar «${revokeLabel(pendingRevoke)}»? El asistente dejará de poder acceder a tus datos.` : ''}
        confirmLabel='Revocar'
        onConfirm={handleConfirmRevoke}
        onCancel={() => setPendingRevoke(null)}
      />
    </PageContainer>
  )
}
