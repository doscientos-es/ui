import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { TableQueryProvider, useTableQuery, type TableRouter, type TableFilter } from './data-table'

const fields: TableFilter[] = [
  {
    id: 'state',
    type: 'choice',
    label: 'Estado',
    options: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ],
  },
]
const next = { search: 'Mataró', filters: { state: ['a', 'b'] } }
describe('TableQueryProvider', () => {
  it('reflects router history and keeps unrelated params and page keys', () => {
    const replace = vi.fn()
    let params = 'clients.q=A&clients.page=4&orders.q=B&orders.page=2&tab=list'
    const wrapper = ({ children }: { children: ReactNode }) => (
      <TableQueryProvider router={{ params, replace }}>{children}</TableQueryProvider>
    )
    const { result, rerender } = renderHook(
      () => useTableQuery(fields, { prefix: 'clients.', pageKey: 'clients.page' }),
      { wrapper },
    )
    expect(result.current.query.search).toBe('A')
    result.current.onChange(next)
    const updated = replace.mock.calls[0]?.[0] as URLSearchParams
    expect(updated.getAll('clients.f.state')).toEqual(['a', 'b'])
    expect(updated.has('clients.page')).toBe(false)
    expect(updated.get('orders.page')).toBe('2')
    expect(updated.get('orders.q')).toBe('B')
    expect(updated.get('tab')).toBe('list')
    params = updated.toString()
    rerender()
    expect(result.current.query).toEqual(next)
    params = 'clients.q=A'
    rerender()
    expect(result.current.query.search).toBe('A')
    expect(replace).toHaveBeenCalledOnce()
  })
  it('passes native query arrays to a typed route and ignores unknown incoming filters', () => {
    const write = vi.fn()
    const router: TableRouter = {
      read: () => ({ search: 'Ada', filters: { state: ['a', 'x'], other: ['x'] } }),
      write,
    }
    const wrapper = ({ children }: { children: ReactNode }) => (
      <TableQueryProvider router={router}>{children}</TableQueryProvider>
    )
    const { result } = renderHook(() => useTableQuery(fields), { wrapper })
    expect(result.current.query).toEqual({ search: 'Ada', filters: { state: ['a'] } })
    result.current.onChange(next)
    expect(write).toHaveBeenCalledWith(next, { prefix: 'table.', pageKey: 'page' })
  })
  it('prefers explicit bindings over a provider and accepts read-only snapshots as strings', () => {
    const replace = vi.fn(),
      explicit = vi.fn()
    const wrapper = ({ children }: { children: ReactNode }) => (
      <TableQueryProvider router={{ params: 'table.q=x', replace }}>{children}</TableQueryProvider>
    )
    const { result } = renderHook(
      () =>
        useTableQuery(fields, new URLSearchParams('table.q=y&page=2'), explicit, { pageKey: '' }),
      { wrapper },
    )
    expect(result.current.query.search).toBe('y')
    result.current.onChange(next)
    expect(explicit.mock.calls[0]?.[0].get('page')).toBe('2')
    expect(replace).not.toHaveBeenCalled()
  })
  it('reports missing configuration without reading window', () => {
    expect(() => renderHook(() => useTableQuery(fields))).toThrow('TableQueryProvider')
  })
})
