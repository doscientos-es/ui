import type { Meta, StoryObj } from '@storybook/react-vite'

import { BrandMark, Eyebrow } from './brand'

const meta = {
  title: 'Components/Data Display/Brand',
  component: BrandMark,
  args: { name: 'Doscientos' },
} satisfies Meta<typeof BrandMark>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Sizes: Story = {
  render: () => (
    <div className="grid gap-4">
      <BrandMark name="Operaciones" size="sm" />
      <BrandMark name="Operaciones" size="md" />
      <Eyebrow>Administración</Eyebrow>
    </div>
  ),
}
export const LongName: Story = { args: { name: 'Gestión interna de operaciones y logística' } }
