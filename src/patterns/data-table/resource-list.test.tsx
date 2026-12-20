import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { SyncIndicator } from '../../components/feedback/data-view-state/data-view-state'
import { FormErrorSummary } from '../../components/feedback/form-feedback/form-feedback'
import { DoscientosProvider } from '../../foundations/ui-messages/ui-messages'
import { useIsMobile } from '../../hooks/use-is-mobile'
import { InlineEdit } from '../detail-drawer/detail-drawer'
import {
  ResourceList,
  useDataTable,
  useTablePreferences,
  useTableColumns,
  resolveTablePreferences,
} from './data-table'
import { DataTableToolbar } from './table-filters'

vi.mock('../../hooks/use-is-mobile', () => ({ useIsMobile: vi.fn(() => false) }))
const data = [{ name: 'Ada' }, { name: 'Pol' }]
function List({ open, mode }: { open: () => void; mode?: 'compact' | 'table' }) {
  const table = useDataTable({
    data,
    columns: [
      { accessorKey: 'name', header: 'Name' },
      { id: 'button', cell: () => <button type="button">Action</button> },
    ],
    initialState: { pagination: { pageIndex: 0, pageSize: 1 } },
  })
  return (
    <ResourceList
      title="Clients"
      table={table}
      onRowOpen={open}
      renderCard={(row) => row.name}
      mobileView={mode}
      cardDensity="compact"
    />
  )
}
it('guards row actions and retains the page when switching to cards', () => {
  const open = vi.fn()
  const view = render(<List open={open} />)
  fireEvent.click(screen.getByText('Action'))
  fireEvent.click(screen.getByText('Ada'), { ctrlKey: true })
  expect(open).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText('Ada'))
  expect(open).toHaveBeenCalledOnce()
  vi.mocked(useIsMobile).mockReturnValue(true)
  view.rerender(<List open={open} />)
  expect(screen.getByRole('listitem').textContent).toBe('Ada')
  expect(screen.queryByText('Pol')).toBeNull()
  vi.mocked(useIsMobile).mockReturnValue(false)
})
it('discards obsolete preferences and isolates users', () => {
  expect(
    resolveTablePreferences(['a'], {
      left: 'a',
      right: 'a',
      widths: { a: 60, b: 200 },
      pageSize: -1,
      order: ['a', 'a', 'b'],
    }),
  ).toMatchObject({ left: 'a', right: undefined, widths: {}, order: ['a'], pageSize: 25 })
  const { result, rerender } = renderHook(
    (key: string) => useTablePreferences(['a'], { storageKey: key }),
    { initialProps: 'test.a' },
  )
  act(() => result.current.setPageSize(50))
  rerender('test.b')
  expect(result.current.layout.pageSize).toBe(25)
  rerender('test.a')
  expect(result.current.layout.pageSize).toBe(50)
  act(() => result.current.reset())
  expect(localStorage.getItem('test.a')).toBeNull()
})
it('allows hiding optional columns explicitly', () => {
  const { result } = renderHook(() =>
    useTableColumns([{ id: 'a', label: 'A' }], undefined, { allowEmpty: true }),
  )
  act(() => result.current.onChange([]))
  expect(result.current.visible).toEqual([])
})
it('uses localized offline feedback and focuses the first invalid field', () => {
  render(
    <DoscientosProvider locale="en" motion="none">
      <SyncIndicator online={false} />
      <input id="name" />
      <FormErrorSummary attempt={1} issues={[{ id: 'name', message: 'Missing' }]} />
    </DoscientosProvider>,
  )
  expect(screen.getByRole('status').textContent).toMatch(/offline/i)
  expect(document.activeElement?.id).toBe('name')
})
it('validates inline edits and saves with Enter', async () => {
  const save = vi.fn(async () => {})
  render(
    <InlineEdit
      label="Name"
      value="Ada"
      validate={(v) => (v ? undefined : 'Missing')}
      onSave={save}
    />,
  )
  fireEvent.click(screen.getByText('Ada'))
  const field = await screen.findByRole('textbox')
  fireEvent.change(field, { target: { value: '' } })
  fireEvent.keyDown(field, { key: 'Enter' })
  expect(save).not.toHaveBeenCalled()
  fireEvent.change(field, { target: { value: 'Pol' } })
  fireEvent.keyDown(field, { key: 'Enter' })
  await waitFor(() => expect(save).toHaveBeenCalledWith('Pol'))
})

it('retains the latest keystroke across a delayed search acknowledgement', async () => {
  const onChange = vi.fn()
  function toolbar(search: string) {
    return (
      <DataTableToolbar
        fields={[]}
        query={{ search, filters: {} }}
        onChange={onChange}
        debounceMs={10}
      />
    )
  }
  const view = render(toolbar(''))
  const input = screen.getByRole('searchbox')
  fireEvent.change(input, { target: { value: 'A' } })
  await waitFor(() => expect(onChange).toHaveBeenCalledWith({ search: 'A', filters: {} }))
  fireEvent.change(input, { target: { value: 'Ad' } })
  view.rerender(toolbar('A'))
  expect(input).toHaveProperty('value', 'Ad')
  view.rerender(toolbar('Other'))
  expect(input).toHaveProperty('value', 'Other')
})

it('keeps the existing page and renders full table on request or desktop', () => {
  vi.mocked(useIsMobile).mockReturnValue(true)
  const open = vi.fn()
  const view = render(<List open={open} mode="compact" />)
  expect(screen.getByRole('listitem').textContent).toBe('Ada')
  expect(screen.queryByText('Pol')).toBeNull()
  view.rerender(<List open={open} mode="table" />)
  expect(screen.getByRole('table')).toBeTruthy()
  expect(screen.queryByText('Pol')).toBeNull()
  vi.mocked(useIsMobile).mockReturnValue(false)
  view.rerender(<List open={open} mode="compact" />)
  expect(screen.getByRole('table')).toBeTruthy()
})

it('shares selected rows between compact and table renderers', () => {
  function SelectionList({ mode }: { mode: 'compact' | 'table' }) {
    const table = useDataTable({
      data,
      columns: [{ accessorKey: 'name', header: 'Name' }],
    })
    return (
      <ResourceList
        title="Clients"
        table={table}
        mobileView={mode}
        renderCard={(row, context) => (
          <label>
            <input
              type="checkbox"
              checked={context.selected}
              disabled={!context.canSelect}
              onChange={(event) => context.toggleSelected(event.currentTarget.checked)}
            />
            {row.name}
          </label>
        )}
      />
    )
  }
  vi.mocked(useIsMobile).mockReturnValue(true)
  const view = render(<SelectionList mode="compact" />)
  fireEvent.click(screen.getByRole('checkbox', { name: 'Ada' }))
  view.rerender(<SelectionList mode="table" />)
  expect(screen.getByRole('row', { name: 'Ada' }).getAttribute('data-state')).toBe('selected')
  view.rerender(<SelectionList mode="compact" />)
  expect((screen.getByRole('checkbox', { name: 'Ada' }) as HTMLInputElement).checked).toBe(true)
  vi.mocked(useIsMobile).mockReturnValue(false)
})
