export interface AdminNotice {
  tone: 'success' | 'error'
  text: string
}

export interface AdminUserRow {
  id: number
  username: string
  email: string
  status: number
  'Rol.rolName'?: string
  Rol?: { rolName: string }
}

export interface AdminRoleRow {
  id?: number
  rolName: string
  Permissions?: { name: string }[]
}
