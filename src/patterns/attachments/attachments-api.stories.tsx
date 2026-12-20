import type { Meta, StoryObj } from '@storybook/react-vite'

import { FileDropzone, FileUploadList } from './attachments'
const meta = {
  title: 'Patterns/Attachments',
  component: FileDropzone,
  args: { onFiles: () => {}, accept: '.pdf,image/*', description: 'PDF o imágenes' },
} satisfies Meta<typeof FileDropzone>
export default meta
type Story = StoryObj<typeof meta>
export const Dropzone: Story = {}
export const Disabled: Story = { args: { isDisabled: true } }
export const Multiple: Story = { args: { multiple: true, maxBytes: 10000000 } }
export const UploadStates: Story = {
  render: () => (
    <FileUploadList
      items={[
        { id: 'one', name: 'Factura.pdf', status: 'success' },
        { id: 'two', name: 'Albarán.pdf', status: 'uploading', progress: 40 },
        { id: 'three', name: 'Documento.pdf', status: 'error', error: 'Error de conexión' },
      ]}
    />
  ),
}
