import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { SearchField } from '../../components/forms/search-field/search-field'
import { FilterBar, FilterGroup, ActiveFilters, FilterChip, FilterDisclosure } from './filter-bar'
const meta = { title: 'Patterns/Filter Bar', component: FilterBar } satisfies Meta<typeof FilterBar>
export default meta
type Story = StoryObj<typeof meta>
export const Inline: Story = {
  render: function Render() {
    const [active, setActive] = useState(true)
    return (
      <FilterBar>
        <FilterGroup>
          <SearchField aria-label="Buscar clientes" />
        </FilterGroup>
        <ActiveFilters>
          {active && <FilterChip onRemove={() => setActive(false)}>Activos</FilterChip>}
        </ActiveFilters>
      </FilterBar>
    )
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    const chip = c.getByRole('button', { name: /Activos/ })
    await userEvent.click(chip)
    await expect(chip).not.toBeInTheDocument()
  },
}
export const Disclosure: Story = {
  render: () => (
    <FilterBar>
      <FilterDisclosure activeCount={1}>
        <SearchField aria-label="Buscar referencia" />
      </FilterDisclosure>
    </FilterBar>
  ),
}
