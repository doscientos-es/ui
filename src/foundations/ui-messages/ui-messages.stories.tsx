import type { Meta, StoryObj } from '@storybook/react-vite'

import { Spinner } from '../../components/feedback/spinner/spinner'
import { SearchField } from '../../components/forms/search-field/search-field'
import { ConfirmDialog } from '../../components/overlays/confirm-dialog/confirm-dialog'
import { UiMessagesProvider, type UiMessagesOverride } from './ui-messages'

const catalan: UiMessagesOverride = {
  common: { cancel: 'Cancel·la', confirm: 'Confirma', loading: 'Carregant', search: 'Cerca' },
  searchField: { clear: 'Esborra la cerca' },
}

const meta = {
  title: 'Components/Foundations/UiMessages',
  component: UiMessagesProvider,
  args: { messages: catalan, children: null },
} satisfies Meta<typeof UiMessagesProvider>

export default meta
type Story = StoryObj<typeof meta>

/** One provider at the app root translates every built-in text; props still win per usage. */
export const Catalan: Story = {
  render: (args) => (
    <UiMessagesProvider {...args}>
      <div className="flex flex-col gap-4">
        <Spinner />
        <SearchField defaultValue="residus" />
        <ConfirmDialog open onOpenChange={() => {}} title="Vols continuar?" onConfirm={() => {}} />
      </div>
    </UiMessagesProvider>
  ),
}

export const SpanishDefaults: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Spinner />
      <SearchField defaultValue="residuos" />
    </div>
  ),
}
