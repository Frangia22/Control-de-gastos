import type {
  McpConnection,
  McpPersonalAccessToken,
  McpPersonalAccessTokenCreated,
  McpSetupResponse
} from '../types'

const API_URL = import.meta.env.VITE_API_URL

const authHeaders = () => ({
  Authorization: `Bearer ${window.localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
})

const handleResponse = async (response) => {
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Error en la solicitud')
  }
  return data
}

export const listConnections = async (): Promise<McpConnection[]> => {
  const response = await fetch(`${API_URL}mcp/connections`, { headers: authHeaders() })
  return handleResponse(response)
}

export const revokeConnection = async (authorizationId: number) => {
  const response = await fetch(`${API_URL}mcp/connections/${authorizationId}`, {
    method: 'DELETE',
    headers: authHeaders()
  })
  return handleResponse(response)
}

export const listPersonalAccessTokens = async (): Promise<McpPersonalAccessToken[]> => {
  const response = await fetch(`${API_URL}mcp/personal-access-tokens`, { headers: authHeaders() })
  return handleResponse(response)
}

export const createPersonalAccessToken = async (label: string): Promise<McpPersonalAccessTokenCreated> => {
  const response = await fetch(`${API_URL}mcp/personal-access-tokens`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ label })
  })
  return handleResponse(response)
}

export const revokePersonalAccessToken = async (tokenId: number) => {
  const response = await fetch(`${API_URL}mcp/personal-access-tokens/${tokenId}`, {
    method: 'DELETE',
    headers: authHeaders()
  })
  return handleResponse(response)
}

export const getMcpSetup = async (): Promise<McpSetupResponse> => {
  const response = await fetch(`${API_URL}mcp/setup`, { headers: authHeaders() })
  return handleResponse(response)
}

export const buildOAuthAuthorizeUrl = (clientId: string, accessToken?: string | null) => {
  const base = API_URL.replace(/\/$/, '')
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: 'http://localhost:8787/callback',
    code_challenge: 'web-flow-placeholder',
    source: 'web'
  })
  if (accessToken) {
    params.set('access_token', accessToken)
  }
  return `${base}mcp/oauth/authorize?${params.toString()}`
}
