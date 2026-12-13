import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { DateRangeCalendar, DateRangePicker } from './date-range-picker'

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
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return (
      <div className="border-border bg-card w-full max-w-[31rem] overflow-hidden rounded-xl border">
        <DateRangeCalendar {...args} onChange={(start, end) => updateArgs({ start, end })} />
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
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
  args: { start: '', end: '' },
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return (
      <div className="w-full max-w-72">
        <DateRangePicker {...args} onChange={(start, end) => updateArgs({ start, end })} />
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: /Periodo del informe/ })
    await userEvent.click(trigger)
    const dialog = await page.findByRole('dialog', { name: 'Periodo del informe' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Esta semana' }))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAccessibleName(/13 abr 2026.*19 abr 2026/)
  },
}

export const OpenBounds: Story = {
  args: { allowOpenStart: true, allowOpenEnd: true, end: '' },
  render: Calendar.render,
}
