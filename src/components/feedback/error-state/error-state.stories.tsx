import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { Button } from '../../actions/button/button'
import {
  ErrorState,
  ErrorStateIcon,
  ErrorStateTitle,
  ErrorStateDescription,
  ErrorStateActions,
} from './error-state'
const meta = { title: 'Components/Feedback/Error State', component: ErrorState } satisfies Meta<
  typeof ErrorState
>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  render: () => (
    <ErrorState>
      <ErrorStateIcon />
      <ErrorStateTitle>No se pudo cargar</ErrorStateTitle>
      <ErrorStateDescription>Comprueba la conexión e inténtalo de nuevo.</ErrorStateDescription>
    </ErrorState>
  ),
}
export const Recoverable: Story = {
  render: function Render() {
    const [recovered, setRecovered] = useState(false)
    return recovered ? (
      <output>Conexión recuperada</output>
    ) : (
      <ErrorState>
        <ErrorStateIcon />
        <ErrorStateTitle>Error de conexión</ErrorStateTitle>
        <ErrorStateActions>
          <Button onPress={() => setRecovered(true)}>Reintentar</Button>
        </ErrorStateActions>
      </ErrorState>
    )
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    await userEvent.click(c.getByRole('button', { name: 'Reintentar' }))
    await expect(c.getByText('Conexión recuperada')).toBeVisible()
  },
}
