import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'

import { FieldChanges } from './field-changes'

const meta = {
  title: 'Components/Field changes',
  component: FieldChanges,
  tags: ['test:ui'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FieldChanges>
export default meta
type Story = StoryObj<typeof meta>

export const Comparison: Story = {
  args: {
    changes: [
      { id: 'price', label: 'Precio por tonelada', before: '125,00 €', after: '140,00 €' },
      { id: 'status', label: 'Estado', before: 'Pendiente', after: 'Aprobado' },
      { id: 'notes', label: 'Notas internas', changed: true },
      { id: 'assigned', label: 'Responsable', before: null, after: 'Gerard' },
      { id: 'active', label: 'Activo', before: false, after: true },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('125,00 €')).toBeVisible()
    await expect(canvas.getByText('Campo modificado')).toBeVisible()
  },
}
export const Narrow: Story = {
  args: {
    changes: [
      {
        id: 'reference',
        label: 'Referencia de documento',
        before: 'EXP-2026-1234567890123456789012345678901234567890',
        after: 'EXP-2026-9876543210987654321098765432109876543210',
      },
      { id: 'add', label: 'Referencia adicional', after: 'Nueva referencia' },
      { id: 'remove', label: 'Código anterior', before: 'ABC-001' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-80 min-w-0">
        <Story />
      </div>
    ),
  ],
}
