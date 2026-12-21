import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { Button } from '../../components/actions/button/button'
import { Badge } from '../../components/data-display/badge/badge'
import {
  DescriptionList,
  DescriptionItem,
  DescriptionTerm,
  DescriptionDetails,
} from '../../components/data-display/description-list/description-list'
import { MetricCard } from '../../components/data-display/metric-card/metric-card'
import { MetricGrid } from '../../components/data-display/metric-grid/metric-grid'
import { SearchField } from '../../components/forms/search-field/search-field'
import { useIsMobile } from '../../hooks/use-is-mobile'
import {
  ResourceList,
  useDataTable,
  type DataTableColumn,
} from '../../patterns/data-table/data-table'
import { RecordDrawer } from '../../patterns/detail-drawer/detail-drawer'
import { PageStack, PageHeader } from '../../patterns/page-header/page-header'

type RecordRow = { id: string; name: string; status: 'Activa' | 'Pendiente'; amount: number }
const rows: RecordRow[] = [
  { id: 'CLI-001', name: 'Taller Olivo', status: 'Activa', amount: 1450 },
  { id: 'CLI-002', name: 'Estudi Nord', status: 'Pendiente', amount: 780 },
  { id: 'CLI-003', name: 'Logística Blau', status: 'Activa', amount: 2110 },
]
const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
function OperationalList({ finance = false }: { finance?: boolean }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<RecordRow | null>(null)
  const mobile = useIsMobile()
  const records = useMemo(
    () => rows.filter((r) => r.name.toLowerCase().includes(query.toLowerCase())),
    [query],
  )
  const columns = useMemo<DataTableColumn<RecordRow>[]>(
    () => [
      { accessorKey: 'id', header: finance ? 'Factura' : 'Código' },
      {
        accessorKey: 'name',
        header: 'Cliente',
        cell: ({ row }) => (
          <Button variant="link" onPress={() => setSelected(row.original)}>
            {row.original.name}
          </Button>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Estado',
        cell: ({ row }) => (
          <Badge variant={row.original.status === 'Activa' ? 'success' : 'warning'}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Importe',
        cell: ({ row }) => money.format(row.original.amount),
      },
    ],
    [finance],
  )
  const table = useDataTable({ data: records, columns, getRowId: (r) => r.id })
  return (
    <PageStack>
      <PageHeader
        heading={finance ? 'Facturación' : 'Clientes'}
        description={
          finance ? 'Consulta las facturas y sus detalles.' : 'Gestiona tus cuentas de cliente.'
        }
      />
      <MetricGrid columns={2}>
        <MetricCard
          label={finance ? 'Total facturado' : 'Cuentas'}
          value={finance ? money.format(rows.reduce((sum, r) => sum + r.amount, 0)) : rows.length}
        />
        <MetricCard
          label="Pendientes"
          value={rows.filter((r) => r.status === 'Pendiente').length}
          tone="warning"
        />
      </MetricGrid>
      <SearchField aria-label="Buscar cliente" value={query} onChange={setQuery} />
      <ResourceList
        title={finance ? 'Facturas' : 'Cartera'}
        table={table}
        mobileView="compact"
        cardDensity="compact"
        onRowOpen={setSelected}
        renderCard={(record) => (
          <div className="flex items-center justify-between gap-2">
            <div>
              <Button variant="link" onPress={() => setSelected(record)}>
                {record.name}
              </Button>
              <div className="text-muted-foreground text-xs">{record.id}</div>
            </div>
            <Badge variant={record.status === 'Activa' ? 'success' : 'warning'}>
              {record.status}
            </Badge>
          </div>
        )}
      />
      <RecordDrawer
        open={selected !== null}
        title={selected?.name ?? ''}
        description={selected?.id}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        {selected && (
          <DescriptionList>
            <DescriptionItem>
              <DescriptionTerm>Estado</DescriptionTerm>
              <DescriptionDetails>{selected.status}</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Importe</DescriptionTerm>
              <DescriptionDetails>{money.format(selected.amount)}</DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        )}
      </RecordDrawer>
      <p className="text-muted-foreground text-xs">
        {mobile ? 'Vista compacta' : 'Vista de tabla'}
      </p>
    </PageStack>
  )
}
const meta = {
  tags: ['!manifest'],
  title: 'Application/Recipes/Operational CRM and billing',
  component: OperationalList,
} satisfies Meta<typeof OperationalList>
export default meta
type Story = StoryObj<typeof meta>
export const Clients: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement)
    await userEvent.type(c.getByRole('searchbox', { name: 'Buscar cliente' }), 'Olivo')
    await userEvent.click(c.getByRole('button', { name: 'Taller Olivo' }))
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
      name: 'Taller Olivo',
    })
    await waitFor(() => expect(dialog).toBeVisible())
  },
}
export const Billing: Story = { args: { finance: true } }
