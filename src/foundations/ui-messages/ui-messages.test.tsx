import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TableEmpty } from '../../components/data-display/table/table'
import { Spinner } from '../../components/feedback/spinner/spinner'
import { ConfirmDialog } from '../../components/overlays/confirm-dialog/confirm-dialog'
import { UiMessagesProvider, defaultUiMessages, useUiMessages } from './ui-messages'

const catalan = {
  common: { loading: 'Carregant', cancel: 'Cancel·la', confirm: 'Confirma' },
  table: { loading: 'Carregant…' },
}

function Probe() {
  const { common, table, dataTable } = useUiMessages()
  return (
    <p>
      {common.loading}|{common.close}|{table.loading}|{dataTable.page(2, 5)}
    </p>
  )
}

describe('UiMessagesProvider', () => {
  it('uses the Spanish defaults without a provider', () => {
    render(<Spinner />)
    expect(screen.getByRole('status', { name: defaultUiMessages.common.loading })).toBeTruthy()
  })

  it('replaces only the texts it receives and keeps the rest of each group', () => {
    render(
      <UiMessagesProvider messages={catalan}>
        <Probe />
      </UiMessagesProvider>,
    )
    expect(screen.getByText('Carregant|Cerrar|Carregant…|Página 2 de 5')).toBeTruthy()
  })

  it('lets a nested provider override its parent while inheriting the rest', () => {
    render(
      <UiMessagesProvider messages={catalan}>
        <UiMessagesProvider messages={{ common: { close: 'Tanca' } }}>
          <Probe />
        </UiMessagesProvider>
      </UiMessagesProvider>,
    )
    expect(screen.getByText('Carregant|Tanca|Carregant…|Página 2 de 5')).toBeTruthy()
  })

  it('translates the built-in texts of components', () => {
    render(
      <UiMessagesProvider messages={catalan}>
        <Spinner />
        <table>
          <tbody>
            <TableEmpty />
          </tbody>
        </table>
        <ConfirmDialog open onOpenChange={() => {}} title="Segur?" onConfirm={() => {}} />
      </UiMessagesProvider>,
    )
    expect(screen.getByRole('status', { name: 'Carregant' })).toBeTruthy()
    expect(screen.getByText(defaultUiMessages.common.noResults)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Cancel·la' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Confirma' })).toBeTruthy()
  })

  it('keeps a text passed as a prop ahead of the provider', () => {
    render(
      <UiMessagesProvider messages={catalan}>
        <ConfirmDialog
          open
          onOpenChange={() => {}}
          title="Segur?"
          cancelLabel="Enrere"
          onConfirm={() => {}}
        />
      </UiMessagesProvider>,
    )
    expect(screen.getByRole('button', { name: 'Enrere' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Confirma' })).toBeTruthy()
  })
})
