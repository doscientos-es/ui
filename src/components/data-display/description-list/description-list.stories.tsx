import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  DescriptionList,
  DescriptionItem,
  DescriptionTerm,
  DescriptionDetails,
} from './description-list'

const meta = {
  title: 'Components/Data Display/Description List',
  component: DescriptionList,
} satisfies Meta<typeof DescriptionList>
export default meta
type Story = StoryObj<typeof meta>
const data = [
  ['Empresa', 'Taller Olivo'],
  ['Referencia', 'CLI-2027-001'],
  ['Correo', 'administracion@example.com'],
  ['Dirección', 'Carrer del Mar, 14, Premià de Mar'],
]
export const Record: Story = {
  render: () => (
    <DescriptionList>
      {data.map(([label, value]) => (
        <DescriptionItem key={label}>
          <DescriptionTerm>{label}</DescriptionTerm>
          <DescriptionDetails>{value}</DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  ),
}
export const MissingAndLongValues: Story = {
  render: () => (
    <DescriptionList>
      <DescriptionItem>
        <DescriptionTerm>Observaciones</DescriptionTerm>
        <DescriptionDetails>
          Referencia de transporte internacional con múltiples destinos y documentación pendiente de
          revisar.
        </DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Teléfono</DescriptionTerm>
        <DescriptionDetails>Sin informar</DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
  ),
}
