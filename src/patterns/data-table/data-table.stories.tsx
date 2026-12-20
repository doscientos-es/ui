import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'

import { TableNumber } from '../../components/data-display/table/table'
import {
  createDataTableSelectionColumn,
  DataTable,
  TableColumnPicker,
  DataTableToolbar,
  DataTableSavedViews,
  filterTableRows,
  TableLayoutMenu,
  tableColumnOrder,
  type TableQuery,
  type TableFilter,
  type TableLayout,
  useDataTable,
  useTableColumns,
  type DataTableColumn,
} from './data-table'

const invoices = [
  { id: 'F-004', client: 'Studio Norte', amount: 780 },
  { id: 'F-003', client: 'Casa Olivo', amount: 1240 },
  { id: 'F-002', client: 'Taller Albor', amount: 420 },
]
type Invoice = (typeof invoices)[number]
const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const columns: DataTableColumn<Invoice>[] = [
  createDataTableSelectionColumn({ rowLabel: (row: Invoice) => `Seleccionar factura ${row.id}` }),
  { accessorKey: 'id', header: 'Factura' },
  { accessorKey: 'client', header: 'Cliente' },
  {
    accessorKey: 'amount',
    header: 'Importe',
    cell: ({ row }) => <TableNumber>{currency.format(row.original.amount)}</TableNumber>,
  },
]

const fields: TableFilter[] = [
  { id: 'id', label: 'Factura', type: 'text' },
  {
    id: 'client',
    label: 'Cliente',
    type: 'choice',
    options: invoices.map(({ client }) => ({ id: client, label: client })),
  },
  { id: 'amount', label: 'Importe', type: 'number' },
]
const options = fields.map((f) => ({ id: f.id, label: f.label, required: f.id === 'id' }))
function InvoiceTable({ empty = false, loading = false }) {
  const [query, setQuery] = useState<TableQuery>({ search: '', filters: {} })
  const [layout, setLayout] = useState<TableLayout>({
    order: [],
    widths: {},
    density: 'comfortable',
  })
  const visibility = useTableColumns(options)
  const rows = useMemo(
    () => filterTableRows(invoices, fields, query, (row, id) => row[id as keyof Invoice]),
    [query],
  )
  const order = useMemo(
    () => tableColumnOrder(['selection', ...options.map((o) => o.id)], layout),
    [layout],
  )
  const table = useDataTable({
    data: empty || loading ? emptyInvoices : rows,
    columns,
    state: { columnOrder: order, columnVisibility: visibility.columnVisibility },
    getRowId: (row) => row.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
  })
  return (
    <>
      <DataTableToolbar
        query={query}
        fields={fields}
        onChange={(next) => {
          table.setPageIndex(0)
          setQuery(next)
        }}
      >
        <DataTableSavedViews
          fields={fields}
          query={query}
          onChange={(next) => {
            table.setPageIndex(0)
            setQuery(next)
          }}
          storageKey="storybook.invoices.views"
        />
        <TableColumnPicker columns={visibility} compactMobile />
        <TableLayoutMenu columns={options} value={layout} onChange={setLayout} />
      </DataTableToolbar>
      <DataTable
        layout={layout}
        stickyHeader
        table={table}
        aria-label="Facturas"
        loading={loading}
        emptyContent="No hay facturas."
      />
    </>
  )
}

const emptyInvoices: Invoice[] = []
const meta = {
  title: 'Components/Data Display/DataTable',
  component: InvoiceTable,
  tags: ['test:ui'],
} satisfies Meta<typeof InvoiceTable>
export default meta
type Story = StoryObj<typeof meta>

export const Interactive: Story = {}
export const Loading: Story = { args: { loading: true } }
export const Empty: Story = { args: { empty: true } }
