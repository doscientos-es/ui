import type { Meta, StoryObj } from '@storybook/react-vite'

import { MoneyField, PercentageField, PhoneField, NifField } from './business-fields'
const meta = {
  title: 'Components/Forms/Business Fields',
  component: MoneyField,
  args: { label: 'Importe', defaultValue: 1250.5 },
} satisfies Meta<typeof MoneyField>
export default meta
type Story = StoryObj<typeof meta>
export const Money: Story = {}
export const ReadOnly: Story = { args: { isReadOnly: true } }
export const Error: Story = { args: { isInvalid: true, errorMessage: 'El importe no es válido' } }
export const OtherFields: Story = {
  render: () => (
    <div className="grid gap-3">
      <PercentageField label="IVA" defaultValue={0.21} />
      <PhoneField label="Teléfono" />
      <NifField label="NIF" />
    </div>
  ),
}
