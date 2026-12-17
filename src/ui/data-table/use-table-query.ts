import { useMemo } from 'react'

import { readTableQuery, writeTableQuery, type TableFilter, type TableQuery } from './table-query'

/** Pass the current location and the router's replace callback. No global history patches. */
export function useTableQuery(
  fields: readonly TableFilter[],
  params: URLSearchParams,
  onReplace: (next: URLSearchParams) => void,
  { prefix = 'table.', pageKey = 'page' } = {},
) {
  const raw = params.toString()
  const query = useMemo(
    () => readTableQuery(new URLSearchParams(raw), fields, prefix),
    [raw, fields, prefix],
  )
  return {
    fields,
    query,
    onChange(next: TableQuery) {
      const result = writeTableQuery(new URLSearchParams(raw), next, prefix)
      if (pageKey) result.delete(pageKey)
      onReplace(result)
    },
  }
}
