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
    const amount = screen.getByRole('checkbox', { name: 'Importe' }) as HTMLInputElement
    await user.click(amount)
    expect(amount.checked).toBe(false)
    const name = screen.getByRole('checkbox', { name: 'Nombre' }) as HTMLInputElement
    expect(name.disabled).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Restablecer columnas' }))
    expect(amount.checked).toBe(true)
  })

  it('isolates preferences and respects new and required columns', () => {
    const key = 'ui.test.columns'
    localStorage.setItem(key, '{"name":false,"amount":false}')
    localStorage.setItem(key + '2', 'invalid')
    const { result, rerender } = renderHook(
      (scope) =>
        useTableColumns(
          [
            { ...options[0], required: true },
            options[1],
            { id: 'new', label: 'Nueva' },
          ],
          scope,
        ),
      { initialProps: key },
    )
    expect(result.current.visible).toEqual(['name', 'new'])
    rerender(key + '2')
    expect(result.current.visible).toEqual(['name', 'amount', 'new'])
    act(() => result.current.onChange(['name', 'amount']))
    expect(localStorage.getItem(key + '2')).toBe('{"new":false}')
    rerender(key)
    expect(result.current.columnVisibility.amount).toBe(false)
    act(() => result.current.onReset())
    expect(localStorage.getItem(key)).toBeNull()
    localStorage.removeItem(key + '2')
  })
})
