import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { TableColumnPicker, useTableColumns } from './data-table'

const options = [
  { id: 'name', label: 'Nombre' },
  { id: 'amount', label: 'Importe' },
] as const

function Example() {
  const columns = useTableColumns(options)
  return <TableColumnPicker columns={columns} />
}

describe('TableColumnPicker', () => {
  it('keeps one column visible and restores defaults', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Columnas' }))
    const amount = screen.getByRole('checkbox', { name: 'Importe' })
    await user.click(amount)
    expect(amount).toHaveProperty('checked', false)
    const name = screen.getByRole('checkbox', { name: 'Nombre' })
    expect(name).toHaveProperty('disabled', true)
    const reset = screen.getByRole('button', { name: 'Restablecer columnas' })
    await user.click(reset)
    expect(amount).toHaveProperty('checked', true)
  })

  it('isolates preferences and respects new and required columns', () => {
    const key = 'ui.test.columns'
    const other = 'ui.test.other'
    localStorage.setItem(key, JSON.stringify({ name: false, amount: false }))
    localStorage.setItem(other, 'invalid')
    const first = { ...options[0], required: true }
    const extra = { id: 'new', label: 'Nueva' }
    const updated = [first, options[1], extra]
    const useColumns = (scope: string) => useTableColumns(updated, scope)
    const { result, rerender } = renderHook(useColumns, { initialProps: key })
    expect(result.current.visible).toEqual(['name', 'new'])
    rerender(other)
    expect(result.current.visible).toEqual(['name', 'amount', 'new'])
    act(() => result.current.onChange(['name', 'amount']))
    expect(localStorage.getItem(other)).toBe(JSON.stringify({ new: false }))
    rerender(key)
    expect(result.current.columnVisibility.amount).toBe(false)
    act(() => result.current.onReset())
    expect(localStorage.getItem(key)).toBeNull()
    localStorage.removeItem(other)
  })
})
