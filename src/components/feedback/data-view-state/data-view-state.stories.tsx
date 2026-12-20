import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import {
  DataState,
  DataViewState,
  DataViewStateTitle,
  DataViewStateDescription,
} from './data-view-state'
const meta = {
  title: 'Components/Feedback/Data View State',
  component: DataState,
  args: { status: 'ready', children: 'Datos disponibles' },
} satisfies Meta<typeof DataState>
export default meta
type Story = StoryObj<typeof meta>
export const Ready: Story = {}
export const Loading: Story = { args: { status: 'loading' } }
export const Empty: Story = { args: { status: 'empty' } }
export const Denied: Story = {
  args: { status: 'denied', children: 'Estos datos no deben mostrarse' },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByText('Estos datos no deben mostrarse'),
    ).not.toBeInTheDocument()
  },
}
export const Retry: Story = {
  render: function Render() {
    const [status, setStatus] = useState<'error' | 'ready'>('error')
    return (
      <DataState status={status} onRetry={() => setStatus('ready')}>
        Datos recuperados
      </DataState>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button'))
    await expect(canvas.getByText('Datos recuperados')).toBeVisible()
  },
}
export const Composition: Story = {
  render: () => (
    <DataViewState>
      <DataViewStateTitle>Sin entregas</DataViewStateTitle>
      <DataViewStateDescription>Selecciona otro período.</DataViewStateDescription>
    </DataViewState>
  ),
}
