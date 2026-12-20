import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from '../../components/actions/button/button'
import { UiMessagesProvider } from '../../foundations/ui-messages/ui-messages'
import { FileDropzone, FileUploadList, ImportDialog, type UploadListItem } from './attachments'

const initial: UploadListItem[] = [
  { id: '1', name: 'Albarà de recollida.pdf', status: 'success' },
  { id: '2', name: 'Justificant de lliurament.jpg', status: 'uploading', progress: 65 },
  { id: '3', name: 'Factura.pdf', status: 'error', error: 'S’ha interromput la connexió.' },
]
function DeliveryFiles() {
  const [items, setItems] = useState(initial)
  function setStatus(id: string, status: UploadListItem['status']) {
    setItems((previous) => previous.map((item) => (item.id === id ? { ...item, status } : item)))
  }
  return (
    <UiMessagesProvider locale="ca">
      <section className="grid gap-3" aria-label="Documents del servei">
        <FileDropzone
          multiple
          accept=".pdf,image/*"
          description="PDF o imatges de fins a 10 MB"
          maxBytes={10000000}
          onFiles={(files) => {
            const pending = files.map((file) => ({
              name: file.name,
              id: crypto.randomUUID(),
              status: 'idle' as const,
            }))
            setItems((previous) => [...previous, ...pending])
          }}
        />
        <FileUploadList
          items={items}
          onRetry={(id) => setStatus(id, 'uploading')}
          onCancel={(id) => setStatus(id, 'cancelled')}
          onRemove={(id) => setItems((previous) => previous.filter((item) => item.id !== id))}
        />
      </section>
    </UiMessagesProvider>
  )
}

function ImportReferences() {
  const [open, setOpen] = useState(false)
  const [references, setReferences] = useState<string[]>([])
  return (
    <>
      <Button onPress={() => setOpen(true)}>Importar referencias</Button>
      <ul>
        {references.map((reference, index) => (
          <li key={index}>{reference}</li>
        ))}
      </ul>
      <ImportDialog
        open={open}
        onOpenChange={setOpen}
        title="Importar referencias"
        description="Archivo de texto con una referencia por línea. Los datos se mantienen en esta página."
        accept=".txt"
        maxBytes={100000}
        prepare={async (file) => {
          const values = (await file.text())
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
          return {
            payload: values,
            rowCount: values.length,
            columns: [{ id: 'ref', label: 'Referencia' }],
            rows: values.slice(0, 20).map((ref, index) => ({ id: String(index), cells: { ref } })),
            errors: new Set(values).size !== values.length ? ['Hay referencias duplicadas.'] : [],
          }
        }}
        onImport={async (values) => setReferences(values)}
      />
    </>
  )
}
const meta = {
  title: 'Application/Attachments',
  component: DeliveryFiles,
  tags: ['!manifest', 'test:ui'],
} satisfies Meta<typeof DeliveryFiles>
export default meta
export const Delivery: StoryObj<typeof meta> = {}
export const Import: StoryObj<typeof meta> = { render: () => <ImportReferences /> }
