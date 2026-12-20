import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Breadcrumbs,
} from './breadcrumb'
const meta = { title: 'Components/Navigation/Breadcrumb', component: Breadcrumbs } satisfies Meta<
  typeof Breadcrumbs
>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  render: () => (
    <Breadcrumbs aria-label="Ruta">
      <Breadcrumb>
        <BreadcrumbLink href="/">Inicio</BreadcrumbLink>
        <BreadcrumbSeparator />
      </Breadcrumb>
      <Breadcrumb>
        <BreadcrumbLink href="/clientes">Clientes</BreadcrumbLink>
        <BreadcrumbSeparator />
      </Breadcrumb>
      <Breadcrumb>
        <BreadcrumbPage>Acme S.L.</BreadcrumbPage>
      </Breadcrumb>
    </Breadcrumbs>
  ),
}

export const DeepPath: Story = {
  render: () => (
    <Breadcrumbs aria-label="Ruta">
      <Breadcrumb>
        <BreadcrumbLink href="#inicio">Inicio</BreadcrumbLink>
        <BreadcrumbSeparator />
      </Breadcrumb>
      <Breadcrumb>
        <BreadcrumbLink href="#operaciones">Operaciones</BreadcrumbLink>
        <BreadcrumbSeparator />
      </Breadcrumb>
      <Breadcrumb>
        <BreadcrumbLink href="#servicios">Servicios</BreadcrumbLink>
        <BreadcrumbSeparator />
      </Breadcrumb>
      <Breadcrumb>
        <BreadcrumbPage>Recogida de residuos industriales</BreadcrumbPage>
      </Breadcrumb>
    </Breadcrumbs>
  ),
}
