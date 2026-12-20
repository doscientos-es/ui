import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from '../../components/actions/button/button'
import { DoscientosProvider } from '../../foundations/ui-messages/ui-messages'
import { EntityDetail, InlineEdit } from '../detail-drawer/detail-drawer'
import { ResourceList, useDataTable } from './data-table'

function Clients() {
  const [data, setData] = useState([
    { id: '1', name: 'Estudi Nord' },
    { id: '2', name: 'Taller Oliva' },
  ])
  const [mode, setMode] = useState<'compact' | 'table'>('compact')
  const [id, select] = useState<string>()
  const active = data.find((row) => row.id === id)
  const table = useDataTable({
    data,
    getRowId: (row) => row.id,
    columns: [
      {
        accessorKey: 'name',
        header: 'Nom',
        cell: ({ row }) => (
          <Button variant="link" onPress={() => select(row.id)}>
            {row.original.name}
          </Button>
        ),
      },
    ],
  })
  return (
    <DoscientosProvider locale="ca" density="compact">
      <ResourceList
        title="Clients"
        cardDensity="compact"
        mobileView={mode}
        actions={
          <Button
            variant="outline"
            className="md:hidden"
            onPress={() => setMode(mode === 'compact' ? 'table' : 'compact')}
          >
            {mode === 'compact' ? 'Taula completa' : 'Llistat compacte'}
          </Button>
        }
        table={table}
        highlightedRowId={id}
        onRowOpen={(row) => select(row.id)}
        renderCard={(row) => <Button onPress={() => select(row.id)}>{row.name}</Button>}
      />
      {active && (
        <EntityDetail
          key={id}
          open
          title={active.name}
          onOpenChange={(open) => {
            if (!open) select(undefined)
          }}
        >
          <InlineEdit
            label="Nom"
            value={active.name}
            validate={(v) => (v.trim() ? undefined : 'Cal indicar el nom')}
            onSave={async (name) => {
              setData((items) => items.map((row) => (row.id === id ? { ...row, name } : row)))
            }}
          />
        </EntityDetail>
      )}
    </DoscientosProvider>
  )
}
export default {
  title: 'Patterns/ResourceList',
  component: Clients,
  tags: ['test:ui'],
} satisfies Meta<typeof Clients>
export const ClientsList: StoryObj<typeof Clients> = {}
