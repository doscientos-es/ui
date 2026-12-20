import type { Meta, StoryObj } from '@storybook/react-vite'

import { DocumentRevisionTimeline } from './document-revisions'

const meta = {
  title: 'Components/Document revisions/Timeline',
  component: DocumentRevisionTimeline,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof DocumentRevisionTimeline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    revisions: [
      {
        id: 'revision-3',
        version: 3,
        createdAt: '2026-12-08T10:42:00Z',
        createdBy: 'Pol',
        changeSummary: 'Actualización de tarifas',
        isCurrent: true,
        status: 'ready',
      },
      {
        id: 'revision-2',
        version: 2,
        createdAt: '2026-12-07T16:20:00Z',
        createdBy: 'Gerard',
        changeSummary: 'Corrección del alcance',
        status: 'ready',
      },
      {
        id: 'revision-1',
        version: 1,
        createdAt: '2026-12-05T09:12:00Z',
        createdBy: 'Pol',
        status: 'archived',
      },
    ],
  },
}

export const Empty: Story = { args: { revisions: [] } }
export const CurrentOnly: Story = {
  args: {
    revisions: [
      {
        id: 'revision-1',
        version: 1,
        createdAt: '2026-12-05T09:12:00Z',
        createdBy: 'Usuario',
        isCurrent: true,
        status: 'ready',
      },
    ],
  },
}
