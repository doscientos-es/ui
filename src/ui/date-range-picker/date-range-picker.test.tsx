import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DateRangeCalendar } from './date-range-picker'

function Fixture({ start = '', end = '' }: { start?: string; end?: string }) {
  const [range, setRange] = useState({ start, end })
  return (
    <DateRangeCalendar
      {...range}
      label="Fechas"
      today="2026-12-31"
      allowOpenStart
      allowOpenEnd
      onChange={(nextStart, nextEnd) => setRange({ start: nextStart, end: nextEnd })}
    />
  )
}

describe('DateRangeCalendar', () => {
  it('selecciona ambos límites con teclado y acepta un rango en orden inverso', async () => {
    render(<Fixture />)
    const day = screen.getByRole('button', { name: /31 de diciembre/ })
    act(() => day.focus())
    await userEvent.keyboard('{Enter}{ArrowLeft}{Enter}')

    const grid = within(screen.getByRole('grid'))
    expect(grid.getAllByRole('gridcell', { selected: true })).toHaveLength(2)
    expect(grid.getByRole('button', { name: /30 de diciembre.*inicio del rango/ })).toBeTruthy()
    expect(grid.getByRole('button', { name: /31 de diciembre.*fin del rango/ })).toBeTruthy()
  })

  it('aplica un atajo que cruza de año y conserva filtros con un único límite', async () => {
    render(<Fixture />)
    const preset = screen.getByRole('button', { name: 'La semana que viene' })
    await userEvent.click(preset)
    expect(preset.getAttribute('aria-pressed')).toBe('true')
    expect(
      screen.getByRole('button', { name: /4 de enero de 2027.*inicio del rango/ }),
    ).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar solo hasta' }))
    expect(screen.getByText('Sin inicio')).toBeTruthy()
    expect(screen.getByRole('button', { name: /10 de enero de 2027.*fin del rango/ })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar fechas' }))
    expect(screen.queryAllByRole('gridcell', { selected: true })).toHaveLength(0)
  })

  it('permite seleccionar el mismo día dos veces sin enviar el formulario', async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Fixture />
      </form>,
    )
    const day = screen.getByRole('button', { name: /31 de diciembre/ })
    await userEvent.click(day)
    await userEvent.click(day)
    expect(screen.getByRole('button', { name: /31 de diciembre.*rango de un día/ })).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
