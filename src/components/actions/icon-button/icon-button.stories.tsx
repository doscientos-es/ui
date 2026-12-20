import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, Mail, Settings } from 'lucide-react'

import { IconButton } from './icon-button'

const meta = {
  title: 'Application/IconButton',
  component: IconButton,
} satisfies Meta<typeof IconButton>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { label: 'Acción' },
  render: () => (
    <div className="flex items-center gap-2">
      <IconButton label="Descargar PDF" variant="outline">
        <Download />
      </IconButton>
      <IconButton label="Enviar email" variant="outline">
        <Mail />
      </IconButton>
      <IconButton label="Ajustes" variant="ghost">
        <Settings />
      </IconButton>
    </div>
  ),
}

export const Disabled: Story = {
  args: { label: 'Descargar PDF', isDisabled: true, children: <Download /> },
}
export const Pending: Story = {
  args: { label: 'Enviar email', isPending: true, children: <Mail /> },
}
