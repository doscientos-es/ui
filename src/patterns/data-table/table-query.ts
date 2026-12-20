type FilterValue = string | number | boolean | null | undefined
export type TableFilter = {
  id: string
  label: string
} & (
  | { type: 'text' | 'date' | 'number' | 'boolean' }
  | { type: 'choice'; options: readonly { id: string; label: string }[] }
)
export type { TableQuery } from '../../foundations/table-query/table-query.types'
import type { TableQuery } from '../../foundations/table-query/table-query.types'

export function readTableQuery(
  params: URLSearchParams,
  fields: readonly TableFilter[],
  prefix = 'table.',
): TableQuery {
  const filters: Record<string, string[]> = Object.create(null)
  for (const field of fields) {
    const values = params.getAll(prefix + 'f.' + field.id)
    if (!values.length) continue
    let clean: string[]
    switch (field.type) {
      case 'choice':
        clean = field.options.filter((o) => values.includes(o.id)).map((o) => o.id)
        break
      case 'boolean':
        clean = values.filter((v) => v === 'true' || v === 'false').slice(0, 1)
        break
      case 'text':
        clean = [
          values[0] ?? '',
          values[1] === 'starts' || values[1] === 'equals' ? values[1] : 'contains',
        ]
        if (!clean[0]?.trim()) continue
        break
      default:
        clean = values.slice(0, 2).map((v) => {
          if (!v) return ''
          if (field.type === 'number') return v.trim() && Number.isFinite(Number(v)) ? v : ''
          const date = new Date(v)
          return /^\d{4}-\d{2}-\d{2}$/.test(v) &&
            Number.isFinite(date.valueOf()) &&
            date.toISOString().startsWith(v)
            ? v
            : ''
        })
    }
    if (clean.some(Boolean)) filters[field.id] = clean
  }
  return { search: params.get(prefix + 'q') ?? '', filters }
}

/** Preserve unrelated query parameters and other lists on the same route. */
export function writeTableQuery(current: URLSearchParams, query: TableQuery, prefix = 'table.') {
  const params = new URLSearchParams(current)
  for (const key of Array.from(params.keys()))
    if (key === prefix + 'q' || key.startsWith(prefix + 'f.')) params.delete(key)
  if (query.search) params.set(prefix + 'q', query.search)
  for (const [id, values] of Object.entries(query.filters))
    for (const value of values) params.append(prefix + 'f.' + id, value)
  return params
}

function normalize(value: FilterValue) {
  return String(value ?? '')
    .trim()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
}

export function hasTableFilterValue(field: TableFilter, values: readonly string[]) {
  return field.type === 'text' ? Boolean(values[0]?.trim()) : values.some(Boolean)
}

/** Numeric and ISO calendar ranges include both endpoints. */
export function matchesTableFilter(
  field: TableFilter,
  value: FilterValue,
  values: readonly string[],
) {
  const [first = '', second = ''] = values
  if (!hasTableFilterValue(field, values)) return true
  if (value === null || value === undefined) return false
  switch (field.type) {
    case 'text': {
      const text = normalize(value),
        term = normalize(first)
      return second === 'equals'
        ? text === term
        : second === 'starts'
          ? text.startsWith(term)
          : text.includes(term)
    }
    case 'choice':
      return values.includes(String(value))
    case 'boolean':
      return String(value) === first
    case 'date': {
      const day = String(value).slice(0, 10)
      return (
        /^\d{4}-\d{2}-\d{2}$/.test(day) && (!first || day >= first) && (!second || day <= second)
      )
    }
    case 'number': {
      const n = Number(value)
      return (
        String(value).trim() !== '' &&
        Number.isFinite(n) &&
        (!first || n >= Number(first)) &&
        (!second || n <= Number(second))
      )
    }
  }
}

/** Only fields explicitly supplied by the app are searchable. Use the query directly for server lists. */
export function filterTableRows<T>(
  rows: T[],
  fields: readonly TableFilter[],
  query: TableQuery,
  getValue: (row: T, id: string) => FilterValue,
) {
  const term = normalize(query.search)
  const active = fields.filter(
    (f) => Object.hasOwn(query.filters, f.id) && hasTableFilterValue(f, query.filters[f.id] ?? []),
  )
  if (!term && !active.length) return rows
  return rows.filter(
    (row) =>
      (!term || fields.some((f) => normalize(getValue(row, f.id)).includes(term))) &&
      active.every((f) => matchesTableFilter(f, getValue(row, f.id), query.filters[f.id] ?? [])),
  )
}
