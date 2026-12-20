import { createContext } from 'react'

import type { TableQuery } from './table-query.types'

export type TableQueryOptions = { prefix?: string; pageKey?: string }
export type TableRouter =
  | { params: string | URLSearchParams; replace: (next: URLSearchParams) => void }
  | {
      read: (options: Required<TableQueryOptions>) => TableQuery
      write: (next: TableQuery, options: Required<TableQueryOptions>) => void
    }

export const TableRouterContext = createContext<TableRouter | null>(null)
