export interface McpPersonalAccessToken {
  id: number
  label: string
  tokenPrefix: string
  createdAt: string
  revokedAt?: string | null
}

export interface McpPersonalAccessTokenCreated extends McpPersonalAccessToken {
  token: string
}

export interface McpSetupClient {
  clientId: string
  label: string
  mcpJsonOAuth: Record<string, unknown>
  mcpJsonPat: Record<string, unknown>
}

export interface McpSetupResponse {
  mcpUrl: string
  oauthDiscoveryUrl: string
  clients: McpSetupClient[]
}
