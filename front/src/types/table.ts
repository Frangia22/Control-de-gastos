import type { ChangeEvent } from 'react'

export interface TableProps {
  title: string
  headers: Array<{ key: string; name: string }>
  dataRow: Array<Record<string, unknown>>
  width: string
  actions?: boolean
  actionsUsers?: boolean
  loading: boolean
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
  value: number
  onDelete: (id: number) => void
  onEdit: (id: number) => void
  onChangeStatusUser?: (id: number, status: number) => void
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void
  searchValue: string
  totalPages: number
  currentPage: number
  onPageChange: (page: number) => void
}
