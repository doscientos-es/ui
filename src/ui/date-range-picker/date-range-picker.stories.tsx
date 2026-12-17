import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type CSSProperties } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { DateRangeCalendar, DateRangePicker, type DateRangePickerProps } from './date-range-picker'

function Example({ inline, ...props }: DateRangePickerProps & { inline?: boolean }) {
  const [range, setRange] = useState({ start: props.start, end: props.end })
  const Component = inline ? DateRangeCalendar : DateRangePicker

  return (
    <Component
      {...props}
      {...range}
      onChange={(start, end) => {
        setRange({ start, end })
        props.onChange(start, end)
      }}
    />
  )
}

const meta = {
  title: 'Components/Forms/Date Range Picker',
  component: DateRangePicker,
  args: {
    label: 'Periodo del informe',
    start: '2026-04-13',
    end: '2026-04-19',
    today: '2026-04-17',
    onChange: () => {},
  },
} satisfies Meta<typeof DateRangePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Calendar: Story = {
  render: (args) => (
    <div className="border-border bg-card w-full max-w-[31rem] overflow-hidden rounded-xl border">
      <Example key={`${args.start}/${args.end}/${args.today}`} {...args} inline />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const picker = canvas.getByRole('group', { name: 'Periodo del informe' })
    const shortcuts = canvas.getByRole('group', { name: 'Atajos de fecha' })
    const grid = canvas.getByRole('grid')
    const shortcutBounds = shortcuts.getBoundingClientRect()
    const gridBounds = grid.getBoundingClientRect()
    if (picker.getBoundingClientRect().width >= 27 * 16) {
      await expect(shortcutBounds.right).toBeLessThan(gridBounds.left)
    } else {
      await expect(shortcutBounds.bottom).toBeLessThan(gridBounds.top)
    }
    await expect(picker.scrollWidth).toBeLessThanOrEqual(picker.clientWidth)
    await expect(canvas.getByRole('button', { name: 'Esta semana' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(canvas.getAllByRole('gridcell', { selected: true })).toHaveLength(7)
    await expect(
      canvas.getByRole('button', { name: /13 de abril.*inicio del rango/ }),
    ).toBeVisible()
    await expect(canvas.getByRole('button', { name: /19 de abril.*fin del rango/ })).toBeVisible()
  },
}

export const Popover: Story = {
  args: { start: '', end: '', clearable: true },
  render: (args) => (
    <div className="w-full max-w-72">
      <Example key={`${args.start}/${args.end}/${args.today}`} {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: /Periodo del informe/ })
    await userEvent.click(trigger)
    const dialog = await page.findByRole('dialog', { name: 'Periodo del informe' })
    const popover = dialog.closest<HTMLElement>('[data-slot="popover"]')
    if (!popover) throw new Error('No se encontró el popover de fechas')
    const surface = within(dialog)
    const range = surface.getByRole('group', { name: 'Periodo del informe' })
    const bounds = popover.getBoundingClientRect()
    await expect(bounds.left).toBeGreaterThanOrEqual(0)
    await expect(bounds.right).toBeLessThanOrEqual(
      canvasElement.ownerDocument.documentElement.clientWidth,
    )
    await expect(popover.scrollWidth).toBeLessThanOrEqual(popover.clientWidth)
    const shortcuts = surface.getByRole('group', { name: 'Atajos de fecha' })
    const table = surface.getByRole('grid')
    if (range.getBoundingClientRect().width >= 27 * 16) {
      await expect(shortcuts.getBoundingClientRect().right).toBeLessThan(
        table.getBoundingClientRect().left,
      )
    } else {
      await expect(shortcuts.getBoundingClientRect().bottom).toBeLessThan(
        table.getBoundingClientRect().top,
      )
    }
    const preset = surface.getByRole('button', { name: 'Esta semana' })
    await userEvent.click(preset)
    await expect(preset).toHaveAttribute('aria-pressed', 'true')
    await expect(surface.queryByRole('button', { name: 'Limpiar fechas' })).toBeNull()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAccessibleName(/13 abr 2026.*19 abr 2026/)
    const clear = canvas.getByRole('button', { name: 'Limpiar fechas' })
    const field = trigger.getBoundingClientRect()
    const addon = clear.getBoundingClientRect()
    await expect(clear.parentElement).toBe(trigger.parentElement)
    await expect(addon.top).toBeGreaterThanOrEqual(field.top)
    await expect(addon.bottom).toBeLessThanOrEqual(field.bottom)
    await expect(addon.right).toBeLessThanOrEqual(field.right)
    await expect(addon.left).toBeGreaterThanOrEqual(field.left + field.width / 2)
    await expect(Number.parseFloat(getComputedStyle(trigger).paddingInlineEnd)).toBeGreaterThan(
      addon.width,
    )
    if (
      canvasElement.ownerDocument.defaultView?.matchMedia('(pointer: coarse), (width < 40rem)')
        .matches
    ) {
      await expect(addon.width).toBeGreaterThanOrEqual(44)
      await expect(addon.height).toBeGreaterThanOrEqual(44)
    }
    await userEvent.click(clear)
    await expect(trigger).toHaveAccessibleName(/Selecciona fechas/)
    await expect(trigger).toHaveFocus()
    await expect(page.queryByRole('dialog')).toBeNull()
  },
}

export const WithSelection: Story = {
  render: Popover.render,
  args: { clearable: true },
}

export const CalendarOnly: Story = {
  args: { presets: [] },
  render: Popover.render,
}

export const OpenBounds: Story = {
  args: { allowOpenStart: true, allowOpenEnd: true, end: '' },
  render: Calendar.render,
}

export const ScopedBrand: Story = {
  tags: ['test:ui'],
  render: (args) => (
    <div
      className="w-full max-w-72 overflow-hidden"
      style={
        {
          '--primary': '#ce8c2c',
          '--primary-foreground': '#171717',
          '--card': '#fff9ed',
          '--foreground': '#171717',
          '--muted': '#f5ead8',
          '--muted-foreground': '#594a39',
          '--surface-subtle': '#fcf2e3',
          '--secondary': '#f5ead8',
          '--secondary-foreground': '#171717',
        } as CSSProperties
      }
    >
      <Example {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: /Periodo del informe/ })
    await userEvent.click(trigger)
    const dialog = await page.findByRole('dialog', { name: 'Periodo del informe' })
    const surface = within(dialog)
    const day = surface.getByRole('button', { name: /13 de abril.*inicio del rango/ })
    const done = surface.getByRole('button', { name: 'Listo' })

    await expect(canvasElement.contains(dialog)).toBe(false)
    await expect(getComputedStyle(day).backgroundColor).toBe('rgb(206, 140, 44)')
    await expect(getComputedStyle(day).color).toBe('rgb(23, 23, 23)')
    await expect(getComputedStyle(done).backgroundColor).toBe('rgb(206, 140, 44)')
    if (
      canvasElement.ownerDocument.defaultView?.matchMedia('(pointer: coarse), (width < 40rem)')
        .matches
    ) {
      await expect(day.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
      await expect(done.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    }
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
  },
}
