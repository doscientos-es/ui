import { useContext, useMemo } from 'react'

import {
  TableRouterContext,
  type TableQueryOptions,
} from '../../foundations/table-query/table-router'
import { readTableQuery, writeTableQuery, type TableFilter, type TableQuery } from './table-query'

type TableBinding = {
  fields: readonly TableFilter[]
  query: TableQuery
  onChange: (next: TableQuery) => void
}

export function useTableQuery(
  fields: readonly TableFilter[],
  options?: TableQueryOptions,
): TableBinding
export function useTableQuery(
  fields: readonly TableFilter[],
  params: URLSearchParams,
  onReplace: (next: URLSearchParams) => void,
  options?: TableQueryOptions,
): TableBinding
export function useTableQuery(
  fields: readonly TableFilter[],
  source: URLSearchParams | TableQueryOptions = {},
  replace?: (next: URLSearchParams) => void,
  options: TableQueryOptions = {},
): TableBinding {
  const parent = useContext(TableRouterContext)
  // The explicit overload is selected by the callback, including cross-realm URLSearchParams.
  const router = replace ? { params: source as URLSearchParams, replace } : parent
  const { prefix = 'table.', pageKey = 'page' } = replace ? options : (source as TableQueryOptions)
  if (!router)
    throw new Error('useTableQuery requiere TableQueryProvider o parámetros y callback explícitos.')
  const keys = { prefix, pageKey }
  const raw =
    'params' in router
      ? router.params.toString()
      : writeTableQuery(new URLSearchParams(), router.read(keys), prefix).toString()
  const query = useMemo(
    () => readTableQuery(new URLSearchParams(raw), fields, prefix),
    [raw, fields, prefix],
  )
  return {
    fields,
    query,
    onChange(next: TableQuery) {
      if ('write' in router) {
        router.write(next, keys)
        return
      }
      const result = writeTableQuery(new URLSearchParams(raw), next, prefix)
      if (pageKey) result.delete(pageKey)
      router.replace(result)
    },
  }
}
