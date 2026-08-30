export type McpConnectionStatus = 'active' | 'revoked'

export interface McpConnection {
  id: number
  clientId: string
  clientLabel: string
  createdAt: string
  status: McpConnectionStatus
}
