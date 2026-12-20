import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '../../components/actions/button/button'
import { TextField } from '../../components/forms/text-field/text-field'
import { AuthShell, AuthCard, AuthMessage, AuthProviderButton } from './auth'
const meta = {
  title: 'Patterns/Auth Shell',
  component: AuthShell,
  args: { title: 'Accede a tu cuenta', children: null },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AuthShell>
export default meta
type Story = StoryObj<typeof meta>
export const Login: Story = {
  render: (args) => (
    <AuthShell {...args}>
      <AuthCard>
        <div className="grid gap-4 p-4">
          <TextField label="Correo" type="email" />
          <AuthProviderButton>Continuar con proveedor</AuthProviderButton>
          <Button>Continuar</Button>
        </div>
      </AuthCard>
    </AuthShell>
  ),
}
export const Recovery: Story = {
  args: { title: 'Recuperar acceso' },
  render: (args) => (
    <AuthShell {...args}>
      <AuthCard>
        <div className="grid gap-4 p-4">
          <AuthMessage tone="success">Revisa tu bandeja de entrada.</AuthMessage>
        </div>
      </AuthCard>
    </AuthShell>
  ),
}
export const Error: Story = {
  args: { title: 'Accede a tu cuenta' },
  render: (args) => (
    <AuthShell {...args}>
      <AuthMessage tone="error">No se pudo iniciar sesión. Revisa tus datos.</AuthMessage>
    </AuthShell>
  ),
}
