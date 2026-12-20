import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { UiMessagesProvider } from '../../foundations/ui-messages/ui-messages'
import { FileDropzone, FileUploadList, ImportDialog, type ImportPreview } from './attachments'

const csv = new File(['ref'], 'datos.CSV', { type: 'text/csv' })
const image = new File(['img'], 'ticket.jpg', { type: 'image/jpeg' })
const invalid = new File(['invalid'], 'invalid.exe')
describe('FileDropzone', () => {
  it('uses the same validation for file selection and drop, supports capture and reselecting', async () => {
    const onFiles = vi.fn()
    const user = userEvent.setup()
    const { rerender } = render(
      <FileDropzone accept=".csv,image/*" capture="environment" multiple onFiles={onFiles} />,
    )
    const input = screen.getByLabelText('Seleccionar archivos')
    expect(input.getAttribute('capture')).toBe('environment')
    fireEvent.dragOver(input)
    fireEvent.dragLeave(input)
    fireEvent.drop(input, { dataTransfer: { files: [image, invalid] } })
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(onFiles).not.toHaveBeenCalled()
    fireEvent.drop(input, { dataTransfer: { files: [csv, image] } })
    expect(onFiles).toHaveBeenLastCalledWith([csv, image])
    expect(screen.queryByRole('alert')).toBeNull()
    rerender(<FileDropzone accept="text/csv" onFiles={onFiles} />)
    await user.upload(input, csv)
    await user.upload(input, csv)
    expect(onFiles).toHaveBeenCalledTimes(3)
    fireEvent.drop(input, { dataTransfer: { files: [csv, csv] } })
    expect(screen.getByRole('alert')).toBeTruthy()
    rerender(<FileDropzone onFiles={onFiles} maxBytes={1} />)
    fireEvent.drop(input, { dataTransfer: { files: [image] } })
    rerender(<FileDropzone onFiles={onFiles} isDisabled />)
    fireEvent.drop(input, { dataTransfer: { files: [csv] } })
    expect(onFiles).toHaveBeenCalledTimes(3)
  })
})
describe('FileUploadList', () => {
  it('only enables valid actions, names files and clamps progress', async () => {
    const user = userEvent.setup()
    const handler = vi.fn()
    const { rerender } = render(
      <UiMessagesProvider locale="en">
        <FileUploadList
          items={[
            { id: 'a', name: 'receipt', status: 'uploading', progress: 180 },
            { id: 'b', name: 'budget', status: 'success' },
            { id: 'c', name: 'bill', status: 'error', error: 'Timeout' },
            { id: 'd', name: 'pending', status: 'uploading' },
            { id: 'e', name: 'waiting', status: 'idle' },
            { id: 'f', name: 'paused', status: 'cancelled' },
          ]}
          onDownload={handler}
          onPreview={handler}
          onRetry={handler}
          onCancel={handler}
          onRemove={handler}
        />
      </UiMessagesProvider>,
    )
    expect(screen.getByRole('progressbar', { name: 'Uploading receipt' })).toHaveProperty(
      'value',
      100,
    )
    expect(
      screen.getByRole('progressbar', { name: 'Uploading pending' }).hasAttribute('value'),
    ).toBe(false)
    expect(screen.queryByRole('button', { name: 'Delete receipt' })).toBeNull()
    expect(screen.getByText('Timeout')).toBeTruthy()
    for (const name of [
      'Cancel receipt',
      'Preview budget',
      'Download budget',
      'Retry bill',
      'Delete paused',
    ])
      await user.click(screen.getByRole('button', { name }))
    expect(handler.mock.calls).toEqual([['a'], ['b'], ['b'], ['c'], ['f']])
    rerender(<FileUploadList items={[]} />)
    expect(screen.queryByRole('list')).toBeNull()
  })
})

const plan: ImportPreview<string> = {
  payload: 'approved',
  rowCount: 25,
  rows: Array.from({ length: 25 }, (_, index) => ({ id: String(index), cells: { amount: index } })),
  columns: [{ id: 'amount', label: 'Importe' }],
}
describe('ImportDialog', () => {
  it('invalidates an old preview, rejects inconsistent imports, and retries failed confirmation', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onImport = vi
      .fn()
      .mockRejectedValueOnce(new Error('private'))
      .mockResolvedValue(undefined)
    const prepare = vi
      .fn()
      .mockRejectedValueOnce(new Error('private'))
      .mockResolvedValueOnce({ ...plan, rowCount: 0 })
      .mockResolvedValueOnce({ ...plan, errors: ['Fila 2 incorrecta'] })
      .mockResolvedValue(plan)
    render(
      <ImportDialog
        open
        title="Clientes"
        onOpenChange={onOpenChange}
        prepare={prepare}
        onImport={onImport}
      />,
    )
    const input = screen.getByLabelText('Seleccionar archivo')
    const confirm = screen.getByRole('button', { name: 'Confirmar importación' })
    expect(confirm).toHaveProperty('disabled', true)
    await user.upload(input, csv)
    expect(await screen.findByText('No se pudo leer el archivo.')).toBeTruthy()
    await user.upload(input, csv)
    expect(await screen.findByText('No hay filas para importar.')).toBeTruthy()
    await user.upload(input, csv)
    expect(await screen.findByText('Fila 2 incorrecta')).toBeTruthy()
    expect(confirm).toHaveProperty('disabled', true)
    await user.upload(input, csv)
    expect(await screen.findByRole('cell', { name: '0' })).toBeTruthy()
    expect(screen.getAllByRole('cell')).toHaveLength(20)
    fireEvent.drop(input, { dataTransfer: { files: [invalid] } })
    expect(screen.queryByRole('table')).toBeNull()
    expect(confirm).toHaveProperty('disabled', true)
    await user.upload(input, csv)
    await user.click(confirm)
    expect(await screen.findByText('No se pudo completar la operación.')).toBeTruthy()
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.click(confirm)
    expect(onImport).toHaveBeenLastCalledWith('approved')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
  it('cancels stale reads and resets when reopened', async () => {
    const user = userEvent.setup()
    let release: (value: ImportPreview<string>) => void = () => {}
    const first = new Promise<ImportPreview<string>>((resolve) => {
      release = resolve
    })
    const prepare = vi.fn().mockReturnValueOnce(first).mockResolvedValue(plan)
    const renderDialog = (open: boolean) => (
      <UiMessagesProvider locale="ca">
        <ImportDialog
          open={open}
          title="Clients"
          onOpenChange={vi.fn()}
          prepare={prepare}
          onImport={vi.fn()}
        />
      </UiMessagesProvider>
    )
    const { rerender } = render(renderDialog(true))
    const input = screen.getByLabelText('Selecciona un fitxer')
    await user.upload(input, csv)
    await user.upload(input, csv)
    expect(prepare.mock.calls[0]?.[1].aborted).toBe(true)
    await act(async () => release({ ...plan, errors: ['obsolete'] }))
    expect(screen.queryByText('obsolete')).toBeNull()
    expect(screen.getByRole('table', { name: 'Vista prèvia' })).toBeTruthy()
    rerender(renderDialog(false))
    expect(prepare.mock.calls[1]?.[1].aborted).toBe(true)
    rerender(renderDialog(true))
    await waitFor(() => expect(screen.queryByRole('table')).toBeNull())
  })
})

it('blocks repeat submission and ignores a late completion after external dismissal', async () => {
  let finish: () => void = () => {}
  const onImport = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve
      }),
  )
  const onOpenChange = vi.fn()
  const { unmount } = render(
    <ImportDialog
      open
      title="Clientes"
      onOpenChange={onOpenChange}
      prepare={async () => plan}
      onImport={onImport}
    />,
  )
  const user = userEvent.setup()
  const input = screen.getByLabelText('Seleccionar archivo')
  await user.upload(input, csv)
  await screen.findByRole('table')
  const form = input.closest('form')
  if (!form) throw new Error('Missing import form')
  fireEvent.submit(form)
  fireEvent.submit(form)
  expect(onImport).toHaveBeenCalledOnce()
  expect(input).toHaveProperty('disabled', true)
  unmount()
  await act(async () => finish())
  expect(onOpenChange).not.toHaveBeenCalled()
})
