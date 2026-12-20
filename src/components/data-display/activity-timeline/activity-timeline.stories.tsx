import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'

import { UiMessagesProvider } from '../../../foundations/ui-messages/ui-messages'
import { ActivityTimeline, type ActivityTimelineItem } from './activity-timeline'

const events: ActivityTimelineItem[] = [
  {
    id: '1',
    title: 'Actualizó la tarifa',
    actor: { name: 'Pol Gubau' },
    occurredAt: '2026-12-20T12:42:00+01:00',
    entity: 'Distribuciones Norte',
    location: 'Mataró',
    outcome: 'success',
    changes: [
      { id: 'price', label: 'Precio por tonelada', before: '125,00 €', after: '140,00 €' },
      { id: 'valid', label: 'Fecha de vigencia', after: '1 de enero de 2027' },
    ],
  },
  {
    id: '2',
    title: 'Envió la propuesta comercial',
    actor: { name: 'Gerard Martínez' },
    occurredAt: '2026-12-20T11:35:00+01:00',
    entity: 'PROP-2026-048',
    outcome: 'success',
    source: 'Web',
  },
  {
    id: '3',
    title: 'Modificó el expediente',
    actor: { name: 'LEX MCP', kind: 'mcp' },
    onBehalfOf: 'Pol Gubau',
    occurredAt: '2026-12-20T10:15:00+01:00',
    entity: 'EXP-2026-098',
    source: 'MCP',
    outcome: 'success',
    changes: [{ id: 'notes', label: 'Notas internas', changed: true }],
  },
  {
    id: '4',
    title: 'No pudo enviar el recordatorio',
    actor: { name: 'Recordatorios', kind: 'automation' },
    occurredAt: '2026-12-19T17:20:00+01:00',
    entity: 'PED-2026-001',
    outcome: 'failure',
    details: 'El proveedor de correo no estaba disponible.',
  },
  {
    id: '5',
    title: 'Intento de exportación',
    actor: { name: 'Sergio' },
    occurredAt: '2026-12-19T12:00:00+01:00',
    entity: 'Informe de actividad',
    outcome: 'denied',
  },
]
const meta = {
  title: 'Components/Activity timeline',
  component: ActivityTimeline,
  tags: ['test:ui'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ActivityTimeline>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { events, timeZone: 'Europe/Madrid' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Ver cambios: Actualizó la tarifa' })
    await userEvent.click(trigger)
    await expect(canvas.getByText('125,00 €')).toBeVisible()
    await expect(canvas.getByText('140,00 €')).toBeVisible()
    await userEvent.click(trigger)
    await expect(canvas.queryByText('125,00 €')).not.toBeInTheDocument()
    await expect(canvas.getByText('Pol Gubau', { selector: 'span' })).toBeVisible()
  },
}
export const Narrow: Story = {
  args: { events, timeZone: 'Europe/Madrid' },
  decorators: [
    (Story) => (
      <div className="max-w-80 min-w-0">
        <Story />
      </div>
    ),
  ],
}
export const Empty: Story = { args: { events: [] } }
export const Loading: Story = { args: { events, status: 'loading' } }
export const Denied: Story = { args: { events, status: 'denied' } }
export const Error: Story = { args: { events, status: 'error', onRetry: () => {} } }
export const Catalan: Story = {
  args: {
    events: [
      {
        id: 'ca-1',
        title: 'Ha actualitzat la tarifa',
        actor: { name: 'Conrad' },
        occurredAt: '2026-12-20T11:30:00Z',
        outcome: 'success',
        changes: [{ id: 'price', label: 'Preu', before: '100 €', after: '120 €' }],
      },
    ],
    timeZone: 'Europe/Madrid',
  },
  decorators: [
    (Story) => (
      <UiMessagesProvider locale="ca">
        <Story />
      </UiMessagesProvider>
    ),
  ],
}
