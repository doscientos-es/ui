import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DateRangeCalendar } from './date-range-picker'

describe('Constrained date calendars', () => {
  it('disables days and shortcuts outside inclusive bounds', async () => {
    const onChange = vi.fn()
    render(
      <DateRangeCalendar
        label="Vacances"
        locale="ca-ES"
        start=""
        end=""
        today="2026-12-13"
        minDate="2026-12-13"
        maxDate="2026-12-20"
        presets={[
          { label: 'Abans del límit', start: '2026-12-12', end: '2026-12-12' },
          { label: 'Dins del període', start: '2026-12-13', end: '2026-12-20' },
          { label: 'Després del límit', start: '2026-12-20', end: '2026-12-21' },
        ]}
        onChange={onChange}
      />,
    )
    const grid = within(screen.getByRole('grid'))
    expect(grid.getByRole<HTMLButtonElement>('button', { name: /12.*desembre/ }).disabled).toBe(
      true,
    )
    expect(grid.getByRole<HTMLButtonElement>('button', { name: /21.*desembre/ }).disabled).toBe(
      true,
    )
    for (const name of ['Abans del límit', 'Després del límit']) {
      const shortcut = screen.getByRole<HTMLButtonElement>('button', { name })
      expect(shortcut.disabled).toBe(true)
      await userEvent.click(shortcut)
    }
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Dins del període' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith('2026-12-13', '2026-12-20')
  })

  it('rejects reversed and impossible preset ranges without blocking valid leap days', async () => {
    const onChange = vi.fn()
    render(
      <DateRangeCalendar
        label="Vacances"
        start=""
        end=""
        today="2028-02-01"
        onChange={onChange}
        presets={[
          { label: 'Reversed', start: '2028-02-29', end: '2028-02-01' },
          { label: 'Impossible', start: '2028-02-30', end: '2028-03-01' },
          { label: 'Leap day', start: '2028-02-29', end: '2028-02-29' },
        ]}
      />,
    )

    for (const name of ['Reversed', 'Impossible']) {
      const shortcut = screen.getByRole<HTMLButtonElement>('button', { name })
      expect(shortcut.disabled).toBe(true)
      await userEvent.click(shortcut)
    }
    expect(onChange).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Leap day' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith('2028-02-29', '2028-02-29')
  })

  it('opens the supplied month and jumps by localized month and year dropdowns', async () => {
    const onChange = vi.fn()
    render(
      <DateRangeCalendar
        label="Vacances"
        locale="ca-ES"
        start=""
        end=""
        today="2026-12-13"
        defaultMonth="2027-01-20"
        minDate="2026-12-13"
        maxDate="2029-12-31"
        monthYearSelect
        selectionMode="day"
        presets={[]}
        onChange={onChange}
      />,
    )
    const year = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Any' })
    const month = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Mes' })
    expect(year.value).toBe('2027')
    expect(screen.getByRole('grid', { name: /gener.*2027/ })).toBeTruthy()
    await userEvent.selectOptions(year, '2029')
    await userEvent.selectOptions(month, within(month).getByRole('option', { name: /març/i }))
    const grid = within(screen.getByRole('grid', { name: /març.*2029/ }))
    await userEvent.click(grid.getByRole('button', { name: /\b10\b.*març/ }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith('2029-03-10', '2029-03-10')
  })

  it('disables the calendar, navigation and clear without discarding the value', async () => {
    const onChange = vi.fn()
    render(
      <DateRangeCalendar
        label="Vacances"
        locale="ca-ES"
        start="2026-12-13"
        end="2026-12-13"
        today="2026-12-13"
        minDate="2026-12-13"
        maxDate="2029-12-31"
        monthYearSelect
        isDisabled
        presetKeys={['today']}
        onChange={onChange}
      />,
    )
    expect(screen.getByRole<HTMLFieldSetElement>('group', { name: 'Vacances' }).disabled).toBe(true)
    const grid = within(screen.getByRole('grid'))
    expect(grid.getAllByRole('gridcell', { selected: true })).toHaveLength(1)
    expect(grid.getByRole<HTMLButtonElement>('button', { name: /14.*desembre/ }).disabled).toBe(
      true,
    )
    for (const name of ['Avui', 'Neteja les dates']) {
      const action = screen.getByRole<HTMLButtonElement>('button', { name })
      expect(action.disabled).toBe(true)
      await userEvent.click(action)
    }
    expect(onChange).not.toHaveBeenCalled()
  })
})
