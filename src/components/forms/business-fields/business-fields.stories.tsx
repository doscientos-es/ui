import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { UiMessagesProvider } from '../../../foundations/ui-messages/ui-messages'
import { EntityPicker } from '../../../patterns/entity-picker/entity-picker'
import { MoneyField, NifField, PercentageField, PhoneField } from './business-fields'

const clients = [
  { id: 'a', name: 'Taller Albor' },
  { id: 'b', name: 'Estudi Nord' },
]

function InvoiceFields() {
  const [selected, setSelected] = useState<(typeof clients)[number] | null>(null)
  return (
    <UiMessagesProvider locale="ca">
      <section className="grid gap-4 sm:grid-cols-2" aria-label="Dades de facturació">
        <EntityPicker
          scopeKey="invoice"
          label="Client"
          placeholder="Cerca per nom"
          selected={selected}
          onChange={setSelected}
          getItemKey={(item) => item.id}
          getItemLabel={(item) => item.name}
          search={async (term) =>
            clients.filter((c) => c.name.toLowerCase().includes(term.toLowerCase()))
          }
        />
        <NifField label="NIF" />
        <PhoneField label="Telèfon" />
        <MoneyField label="Base imposable" defaultValue={1250.5} />
        <PercentageField label="IVA" defaultValue={0.21} />
      </section>
    </UiMessagesProvider>
  )
}
const meta = {
  title: 'Application/Invoice fields',
  component: InvoiceFields,
  tags: ['!manifest', 'test:ui'],
} satisfies Meta<typeof InvoiceFields>
export default meta
export const Invoice: StoryObj<typeof meta> = {}
