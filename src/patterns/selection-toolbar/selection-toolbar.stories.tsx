import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { Button } from '../../components/actions/button/button'
import { SelectionToolbar } from './selection-toolbar'
const meta = {
  title: 'Patterns/Selection Toolbar',
  component: SelectionToolbar,
  args: { count: 3 },
} satisfies Meta<typeof SelectionToolbar>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  render: (args) => (
    <SelectionToolbar {...args}>
      <Button variant="outline" size="sm">
        Exportar
      </Button>
    </SelectionToolbar>
  ),
}
export const Clear: Story = {
  render: function Render() {
    const [count, setCount] = useState(12)
    return (
      <SelectionToolbar count={count}>
        <Button variant="outline" onPress={() => setCount(0)}>
          Quitar selección
        </Button>
      </SelectionToolbar>
    )
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    await userEvent.click(c.getByRole('button', { name: 'Quitar selección' }))
    await expect(c.getByText(/0 /)).toBeVisible()
  },
}
