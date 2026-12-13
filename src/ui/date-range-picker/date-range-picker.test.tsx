import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DateRangeCalendar, DateRangePicker } from './date-range-picker'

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

describe('Date range localization', () => {
  it('lets the app rename shortcuts and the calendar controls independently', async () => {
    const onChange = vi.fn()
    render(
      <DateRangeCalendar
        start=""
        end=""
        locale="ca-ES"
        label="Període"
        today="2026-04-17"
        presetKeys={['nextWeek', 'today']}
        presetLabels={{ nextWeek: 'Proper torn' }}
        labels={{ nextMonth: 'Mes posterior', shortcuts: 'Dreceres de període' }}
        onChange={onChange}
      />,
    )
    const shortcuts = within(screen.getByRole('group', { name: 'Dreceres de període' }))
    const buttons = shortcuts.getAllByRole('button')
    expect(buttons.map((button) => button.textContent?.trim())).toEqual(['Proper torn', 'Avui'])
    expect(screen.getByRole('button', { name: 'Mes posterior' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /17.*abril.*avui/i })).toBeTruthy()

    await userEvent.click(shortcuts.getByRole('button', { name: 'Proper torn' }))
    expect(onChange).toHaveBeenCalledWith('2026-04-20', '2026-04-26')
  })

  it('localizes a single open bound and the reset icon in the closed input', () => {
    render(
      <DateRangePicker
        start="2026-04-17"
        end=""
        locale="en-GB"
        label="Reporting period"
        allowOpenEnd
        labels={{ noEnd: 'No deadline', clear: 'Reset period' }}
        onChange={vi.fn()}
      />,
    )
    expect(
      screen.getByRole('button', { name: /Reporting period.*17 Apr 2026.*No deadline/ }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Reset period' })).toBeTruthy()
  })
})
