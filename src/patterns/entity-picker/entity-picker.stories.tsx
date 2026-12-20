import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { EntityPicker } from './entity-picker'
type Entity = { id: string; name: string }
const people: Entity[] = [
  { id: 'a', name: 'Ana García' },
  { id: 'b', name: 'Bernat Soler' },
]
const getItemKey = (item: Entity) => item.id
const getItemLabel = (item: Entity) => item.name
const search = async (term: string, signal: AbortSignal) => {
  if (signal.aborted) return []
  return people.filter((item) => item.name.toLowerCase().includes(term.toLowerCase()))
}
const meta: Meta<typeof EntityPicker<Entity>> = {
  title: 'Patterns/Entity Picker',
  component: EntityPicker,
  args: {
    label: 'Responsable',
    scopeKey: 'demo',
    selected: null,
    onChange: () => {},
    search,
    getItemKey,
    getItemLabel,
  },
} satisfies Meta<typeof EntityPicker<Entity>>
export default meta
type Story = StoryObj<typeof meta>
export const RemoteSearch: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState<Entity | null>(null)
    return <EntityPicker {...args} selected={selected} onChange={setSelected} />
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const input = canvas.getByRole('combobox', { name: 'Responsable' })
    await userEvent.type(input, 'Ana')
    await userEvent.click(await page.findByRole('option', { name: 'Ana García' }))
    await expect(input).toHaveValue('Ana García')
  },
}
export const ExistingSelection: Story = { args: { selected: people[0], isReadOnly: true } }
export const Disabled: Story = { args: { isDisabled: true } }
export const FailedLookup: Story = {
  render: RemoteSearch.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('combobox', { name: 'Responsable' }), 'Ana')
    await expect(await canvas.findByRole('alert')).toBeVisible()
  },
  args: {
    search: async () => {
      throw new Error('Demo lookup failed')
    },
  },
}
