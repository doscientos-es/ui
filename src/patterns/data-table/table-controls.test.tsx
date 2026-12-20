import { fireEvent, render, screen, waitFor, renderHook } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'

import { UiMessagesProvider } from '../../foundations/ui-messages/ui-messages'
import {
  DataTableToolbar,
  DataTableSavedViews,
  DataTableColumnFilter,
  TableLayoutMenu,
  ExportMenu,
  BulkActions,
  useTableQuery,
  type TableQuery,
  type TableFilter,
} from './data-table'

const fields: TableFilter[] = [
  { id: 'state', type: 'boolean', label: 'Activo' },
  { id: 'client', type: 'text', label: 'Cliente' },
]
function Example() {
  const [query, onChange] = useState<TableQuery>({ search: '', filters: {} })
  return (
    <>
      <DataTableToolbar fields={fields} query={query} onChange={onChange} debounceMs={5} />
      <DataTableSavedViews
        fields={fields}
        query={query}
        onChange={onChange}
        storageKey="test.filters"
      />
      <output>{JSON.stringify(query)}</output>
    </>
  )
}

describe('shared table controls', () => {
  it('keeps router state isolated', () => {
    const replace = vi.fn()
    const { result } = renderHook(() =>
      useTableQuery(fields, new URLSearchParams('page=5&tab=a'), replace),
    )
    result.current.onChange({ search: 'abc', filters: {} })
    expect(replace.mock.calls[0]?.[0].toString()).toBe('tab=a&table.q=abc')
  })
  it('keeps an empty text operator out of router state until a term is entered', async () => {
    const user = userEvent.setup()
    const replace = vi.fn()
    function RoutedExample() {
      const [params, setParams] = useState(new URLSearchParams('page=5&tab=a'))
      const query = useTableQuery(fields, params, (next) => {
        replace(next.toString())
        setParams(next)
      })
      return <DataTableToolbar {...query} />
    }
    render(<RoutedExample />)
    const trigger = screen.getByRole('button', { name: /Filtrar.*Cliente/ })
    await user.click(trigger)
    await user.selectOptions(screen.getByRole('combobox'), 'starts')
    expect(replace).not.toHaveBeenCalled()
    expect(trigger.getAttribute('aria-pressed')).toBe('false')

    const input = screen.getByRole('textbox', { name: 'Cliente' })
    await user.type(input, 'Ana')
    expect(replace).toHaveBeenLastCalledWith('tab=a&table.f.client=Ana&table.f.client=starts')
    expect(trigger.getAttribute('aria-pressed')).toBe('true')
    await user.clear(input)
    expect(replace).toHaveBeenLastCalledWith('tab=a')
    expect(screen.getByRole('combobox')).toHaveProperty('value', 'starts')
    await user.type(input, 'Leo')
    expect(replace).toHaveBeenLastCalledWith('tab=a&table.f.client=Leo&table.f.client=starts')
  })
  it('debounces, saves and restores a query without touching row data', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const input = screen.getByRole('searchbox')
    await user.type(input, 'Ada')
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Ada'))
    await user.click(screen.getByRole('button', { name: 'Vistas' }))
    await user.type(screen.getByRole('textbox', { name: 'Vistas' }), 'Recientes')
    await user.click(screen.getByRole('button', { name: 'Guardar vista' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Recientes' })).toBeNull())
    await user.click(screen.getByRole('button', { name: 'Limpiar' }))
    expect(input).toHaveProperty('value', '')
    await user.click(screen.getByRole('button', { name: 'Vistas' }))
    await user.click(screen.getByRole('button', { name: 'Recientes' }))
    expect(input).toHaveProperty('value', 'Ada')
    await user.click(screen.getByRole('button', { name: 'Eliminar Recientes' }))
    expect(localStorage.getItem('test.filters')).toBe('[]')
    localStorage.removeItem('test.filters')
  })
  it('filters by false, text, multiple values and numeric bounds', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const filter = (field: TableFilter) => (
      <DataTableColumnFilter field={field} value={[]} onChange={onChange} />
    )
    const { rerender } = render(filter({ id: 'b', type: 'boolean', label: 'Activo' }))
    await user.click(screen.getByRole('button', { name: /Filtrar/ }))
    await user.selectOptions(screen.getByRole('combobox'), 'false')
    expect(onChange).toHaveBeenLastCalledWith(['false'])
    rerender(filter({ id: 'n', type: 'text', label: 'Nombre' }))
    onChange.mockClear()
    await user.selectOptions(screen.getByRole('combobox'), 'equals')
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('combobox')).toHaveProperty('value', 'equals')
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ana' } })
    expect(onChange).toHaveBeenLastCalledWith(['Ana', 'equals'])
    rerender(filter({ id: 'x', type: 'number', label: 'Precio' }))
    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '0' } })
    expect(onChange).toHaveBeenLastCalledWith(['0', ''])
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '5' } })
    expect(onChange).toHaveBeenLastCalledWith(['', '5'])
    rerender(
      filter({
        id: 's',
        type: 'choice',
        label: 'Estado',
        options: [{ id: 'ok', label: 'Pagada' }],
      }),
    )
    await user.click(screen.getByRole('checkbox'))
    expect(onChange).toHaveBeenLastCalledWith(['ok'])
    await user.click(screen.getByRole('button', { name: 'Limpiar' }))
    expect(onChange).toHaveBeenLastCalledWith([])
  })
  it('exposes keyboard alternatives to drag, pin and resize', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <TableLayoutMenu
        columns={fields}
        value={{ order: [], density: 'comfortable', widths: {} }}
        onChange={onChange}
      />,
    )
    await user.click(screen.getByRole('button', { name: /Densidad/ }))
    await user.click(screen.getByRole('button', { name: 'Compacta' }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ density: 'compact' }))
    await user.click(screen.getByRole('button', { name: 'Mover Activo Derecha' }))
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ order: ['client', 'state'] }),
    )
    await user.selectOptions(screen.getByRole('combobox', { name: 'Fijar Cliente' }), 'right')
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ right: 'client' }))
    fireEvent.change(screen.getAllByRole('slider')[0] as HTMLInputElement, {
      target: { value: '310' },
    })
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ widths: { state: 310 } }))
    await user.click(screen.getByRole('button', { name: 'Restablecer' }))
  })
  it('only offers allowed export formats and scopes', async () => {
    const user = userEvent.setup()
    const run = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined)
    render(
      <UiMessagesProvider locale="ca">
        <ExportMenu scopes={['page', 'filtered']} formats={['csv']} onExport={run} />
      </UiMessagesProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Exporta' }))
    await user.selectOptions(screen.getByRole('combobox'), 'filtered')
    await user.click(screen.getByRole('button', { name: 'CSV' }))
    expect(run).toHaveBeenCalledWith({ format: 'csv', scope: 'filtered' })
    expect(await screen.findByRole('alert')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'CSV' }))
    expect(run).toHaveBeenCalledTimes(2)
  })
  it('confirms destructive actions and rejects stale server scopes', async () => {
    const user = userEvent.setup()
    const run = vi.fn().mockResolvedValue(undefined)
    const onChange = vi.fn()
    const props = {
      onChange,
      actions: [{ id: 'x', label: 'Eliminar', destructive: true, run }],
      results: { queryKey: 'abc', total: 100 },
    }
    const { rerender } = render(<BulkActions {...props} selection={{ kind: 'ids', ids: ['1'] }} />)
    await user.click(screen.getByRole('button', { name: /Seleccionar todos/ }))
    const selection = onChange.mock.calls[0]?.[0]
    expect(selection).toEqual({ kind: 'query', queryKey: 'abc', total: 100, excludedIds: [] })
    rerender(<BulkActions {...props} selection={selection} />)
    await user.click(screen.getByRole('button', { name: 'Eliminar' }))
    expect(run).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Confirmar' }))
    expect(run).toHaveBeenCalledWith(selection)
    rerender(<BulkActions {...props} selection={{ ...selection, queryKey: 'other' }} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
