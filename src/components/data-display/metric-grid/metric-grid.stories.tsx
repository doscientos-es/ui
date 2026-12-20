import type { Meta, StoryObj } from '@storybook/react-vite'

import { MetricCard } from '../metric-card/metric-card'
import { MetricGrid } from './metric-grid'
const meta = {
  title: 'Components/Data Display/Metric Grid',
  component: MetricGrid,
  args: { columns: 4 },
} satisfies Meta<typeof MetricGrid>
export default meta
type Story = StoryObj<typeof meta>
export const Dashboard: Story = {
  render: (args) => (
    <MetricGrid {...args}>
      <MetricCard label="Ingresos" value="12.450 €" trend="up" delta="+8%" />
      <MetricCard label="Pedidos" value="38" />
      <MetricCard label="Pendientes" value="6" tone="warning" />
      <MetricCard label="Margen" value="—" loading />
    </MetricGrid>
  ),
}
export const TwoColumns: Story = { ...Dashboard, args: { columns: 2 } }
export const ThreeColumns: Story = { ...Dashboard, args: { columns: 3 } }
