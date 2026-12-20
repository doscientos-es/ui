import type { Meta, StoryObj } from '@storybook/react-vite'

import { LoadingOverlay } from './loading-overlay'
const meta = { title: 'Application/LoadingOverlay', component: LoadingOverlay } satisfies Meta<
  typeof LoadingOverlay
>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  render: () => (
    <div className="border-border bg-background relative h-48 rounded-xl border">
      <LoadingOverlay label="Cargando clientes" />
    </div>
  ),
}

export const ExistingContent: Story = {
  render: () => (
    <section className="relative min-h-40 rounded-xl border p-4" aria-label="Facturas">
      <h2 className="font-medium">Facturas pendientes</h2>
      <p className="text-muted-foreground text-sm">Actualizando listado</p>
      <LoadingOverlay label="Actualizando datos" />
    </section>
  ),
}
