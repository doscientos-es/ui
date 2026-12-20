import type { Meta, StoryObj } from '@storybook/react-vite'
import { CalendarDays, FileText, HardHat, Settings, Users, Wallet, House } from 'lucide-react'
import { useState, type CSSProperties } from 'react'

import { BrandMark } from '../../components/data-display/brand/brand'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/data-display/card/card'
import { MetricCard } from '../../components/data-display/metric-card/metric-card'
import { MetricGrid } from '../../components/data-display/metric-grid/metric-grid'
import { Dialog } from '../../components/overlays/dialog/dialog'
import { GlobalSearch } from '../global-search/global-search'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderHeading,
  PageHeaderTitle,
  PageStack,
} from '../page-header/page-header'
import { WorkspaceShell, type WorkspaceNavGroup } from './workspace-shell'

/** Palette of Menos Líos: soft green, white surfaces and hairline borders. */
const menosLios = {
  '--background': '#f8f9f7',
  '--card': '#ffffff',
  '--sidebar': '#ffffff',
  '--foreground': '#171717',
  '--muted': '#f1f3f0',
  '--muted-foreground': '#62685f',
  '--primary': '#2a4227',
  '--primary-foreground': '#ffffff',
  '--border': '#e3e7df',
  '--ring': '#4d7a45',
} as CSSProperties

const meta = {
  title: 'Application/Recipes/Workspace shell',
  component: WorkspaceShell,
  parameters: { layout: 'fullscreen' },
  tags: ['test:ui'],
} satisfies Meta<typeof WorkspaceShell>

export default meta
type Story = StoryObj<typeof meta>

const destinations = [
  { id: 'home', label: 'Resumen', href: '#resumen', icon: <House /> },
  { id: 'clients', label: 'Clientes', href: '#clientes', icon: <Users /> },
  { id: 'jobs', label: 'Trabajos', href: '#trabajos', icon: <HardHat /> },
  {
    id: 'estimates',
    label: 'Presupuestos',
    mobileLabel: 'Presup.',
    href: '#p',
    icon: <FileText />,
  },
  { id: 'invoices', label: 'Facturas', href: '#facturas', icon: <Wallet /> },
  { id: 'calendar', label: 'Agenda', href: '#agenda', icon: <CalendarDays /> },
  { id: 'settings', label: 'Ajustes', href: '#ajustes', icon: <Settings /> },
]

function groupsFor(activeId: string): WorkspaceNavGroup[] {
  const withActive = (ids: string[]) =>
    destinations
      .filter((item) => ids.includes(item.id))
      .map((item) => ({ ...item, active: item.id === activeId }))
  return [
    { id: 'work', label: 'Trabajo', items: withActive(['home', 'clients', 'jobs', 'estimates']) },
    { id: 'money', label: 'Dinero', items: withActive(['invoices', 'calendar', 'settings']) },
  ]
}

function Example() {
  const [active, setActive] = useState('home')
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const items = destinations
    .map(({ id, label }) => ({ id, title: label }))
    .filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase()))
  const groups = groupsFor(active)

  return (
    <div
      style={menosLios}
      className="font-sans"
      onClickCapture={(event) => {
        const link = (event.target as Element).closest('a')
        const id = destinations.find((item) => item.href === link?.getAttribute('href'))?.id
        if (id) {
          event.preventDefault()
          setActive(id)
        }
      }}
    >
      <WorkspaceShell
        groups={groups}
        brand={<BrandMark name="Menos Líos" size="sm" />}
        onSearch={() => setSearchOpen(true)}
        sidebarFooter={<p className="text-muted-foreground px-2 text-xs">Ana García · Admin</p>}
      >
        <PageStack>
          <PageHeader>
            <PageHeaderHeading>
              <PageHeaderTitle>
                {destinations.find((item) => item.id === active)?.label}
              </PageHeaderTitle>
              <PageHeaderDescription>Así queda la base de una app nueva.</PageHeaderDescription>
            </PageHeaderHeading>
          </PageHeader>
          <MetricGrid columns={3}>
            <MetricCard label="Facturado" value="48.290 €" variant="flat" />
            <MetricCard label="Clientes activos" value="248" variant="flat" />
            <MetricCard label="Pendiente de cobro" value="12.840 €" variant="flat" />
          </MetricGrid>
          <Card variant="flat">
            <CardHeader>
              <CardTitle>Próximos trabajos</CardTitle>
            </CardHeader>
            <CardContent>Reforma baño · Calle Mayor 12 — jueves 9:00</CardContent>
          </Card>
        </PageStack>
      </WorkspaceShell>
      <Dialog title="Búsqueda global" open={searchOpen} onOpenChange={setSearchOpen}>
        <GlobalSearch
          label="Buscar en el espacio"
          placeholder="Busca secciones…"
          items={items}
          query={query}
          onQueryChange={setQuery}
          onAction={(item) => {
            setActive(item.id)
            setSearchOpen(false)
            setQuery('')
          }}
        />
      </Dialog>
    </div>
  )
}

export const MenosLios: Story = {
  args: { groups: [], brand: null, children: null },
  render: () => <Example />,
}

export const Movil: Story = {
  ...MenosLios,
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
}
