import { describe, expect, it } from 'vitest'

import { tableColumnOrder, columnStyle } from './column-layout'
import {
  filterTableRows,
  matchesTableFilter,
  readTableQuery,
  writeTableQuery,
  type TableFilter,
} from './table-query'

const fields: TableFilter[] = [
  { id: 'name', label: 'Nombre', type: 'text' },
  { id: 'active', label: 'Activo', type: 'boolean' },
  { id: 'issued', label: 'Emisión', type: 'date' },
  { id: 'amount', label: 'Importe', type: 'number' },
  {
    id: 'status',
    label: 'Estado',
    type: 'choice',
    options: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
  },
]
describe('table query', () => {
  it('retains unrelated params, zero, false, open ranges and repeated values', () => {
    const query = {
      search: 'García & Co',
      filters: {
        name: ['Gu', 'starts'],
        active: ['false'],
        issued: ['', '2026-03-01'],
        amount: ['0', ''],
        status: ['a', 'b'],
      },
    }
    const params = writeTableQuery(new URLSearchParams('tab=2&table.f.old=x&other.q=1'), query)
    expect(params.get('tab')).toBe('2')
    expect(params.has('table.f.old')).toBe(false)
    expect(params.get('other.q')).toBe('1')
    expect(readTableQuery(params, fields)).toEqual(query)
  })
  it('discards invalid values and unavailable fields', () => {
    expect(
      readTableQuery(
        new URLSearchParams(
          'table.f.name=%20&table.f.active=1&table.f.issued=2025-02-29&table.f.amount=NaN&table.f.status=x&table.f.other=leak',
        ),
        fields,
      ).filters,
    ).toEqual({})
  })
  it('combines columns with AND and values in a column with OR', () => {
    const rows = [
      { name: 'Èric', amount: 0, status: 'a', active: false, issued: '2026-03-01' },
      { name: 'Eric', amount: 3, status: 'b', active: true, issued: '2026-04-01' },
    ]
    const get = (row: (typeof rows)[number], id: string) => row[id as keyof typeof row]
    expect(
      filterTableRows(
        rows,
        fields,
        {
          search: 'eric',
          filters: {
            name: ['ÉR', 'starts'],
            amount: ['0', '1'],
            active: ['false'],
            status: ['a', 'b'],
            issued: ['2026-03-01', '2026-03-01'],
          },
        },
        get,
      ),
    ).toEqual([rows[0]])
    expect(filterTableRows(rows, fields, { search: '', filters: {} }, get)).toBe(rows)
    expect(
      filterTableRows(rows, fields, { search: '', filters: { name: ['eric', 'equals'] } }, get),
    ).toEqual(rows)
    expect(
      filterTableRows(rows, fields, { search: '', filters: { name: ['ri', 'contains'] } }, get),
    ).toEqual(rows)
    for (const field of fields) {
      expect(matchesTableFilter(field, null, ['x'])).toBe(false)
      expect(matchesTableFilter(field, null, [])).toBe(true)
    }
  })
  it('ignores a draft text operator locally, including rows with missing values', () => {
    const rows = [{ name: 'Ana' }, { name: null }]
    const query = { search: '', filters: { name: [' ', 'equals'] } }
    expect(filterTableRows(rows, fields, query, (row) => row.name)).toBe(rows)
    expect(
      matchesTableFilter({ id: 'name', label: 'Nombre', type: 'text' }, null, ['', 'equals']),
    ).toBe(true)
    expect(readTableQuery(writeTableQuery(new URLSearchParams(), query), fields).filters).toEqual(
      {},
    )
  })
  it('orders known IDs only and clamps widths', () => {
    const layout = {
      density: 'compact' as const,
      order: ['old', 'b', 'b'],
      left: 'c',
      right: 'a',
      widths: { a: 999 },
    }
    expect(tableColumnOrder(['a', 'b', 'c', 'd'], layout)).toEqual(['c', 'b', 'd', 'a'])
    expect(columnStyle(layout, 'a')?.width).toBe(640)
    expect(columnStyle(layout, 'd')?.width).toBe(180)
  })
})
