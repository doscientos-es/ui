import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'

import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

const meta = { title: 'Components/Navigation/Tabs', component: Tabs } satisfies Meta<typeof Tabs>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Tabs defaultSelectedKey="summary" className="w-96">
      <TabsList aria-label="Vista de proyecto">
        <TabsTrigger id="summary">Resumen</TabsTrigger>
        <TabsTrigger id="activity">Actividad</TabsTrigger>
      </TabsList>
      <TabsContent id="summary">El proyecto está activo y actualizado hoy.</TabsContent>
      <TabsContent id="activity">No hay cambios pendientes.</TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    canvas.getByRole('tab', { name: 'Resumen' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Actividad' })).toHaveFocus()
    await expect(canvas.getByRole('tab', { name: 'Actividad' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(canvas.getByRole('tabpanel', { name: 'Actividad' })).toHaveTextContent(
      'No hay cambios pendientes.',
    )
    await userEvent.keyboard('{Home}')
    await expect(canvas.getByRole('tab', { name: 'Resumen' })).toHaveFocus()
  },
}

export const DisabledPanel: Story = {
  render: () => (
    <Tabs defaultSelectedKey="summary">
      <TabsList aria-label="Vista de proyecto">
        <TabsTrigger id="summary">Resumen</TabsTrigger>
        <TabsTrigger id="activity">Actividad</TabsTrigger>
        <TabsTrigger id="payments" isDisabled>
          Pagos
        </TabsTrigger>
      </TabsList>
      <TabsContent id="summary">Resumen del registro.</TabsContent>
      <TabsContent id="activity">Cambios recientes.</TabsContent>
      <TabsContent id="payments">No disponible.</TabsContent>
    </Tabs>
  ),
}
