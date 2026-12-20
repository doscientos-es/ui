import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import { DataState } from '../../components/feedback/data-view-state/data-view-state'
import { UiMessagesProvider } from '../../foundations/ui-messages/ui-messages'
import { RecordDrawer } from './detail-drawer'

it('guards dirty forms and releases the browser handler when closed', async () => {
  const onOpenChange = vi.fn()
  const user = userEvent.setup()
  const { unmount } = render(
    <UiMessagesProvider locale="en">
      <RecordDrawer
        open
        isDirty
        title="Invoice"
        href="/invoice"
        actions={<span>Actions</span>}
        onOpenChange={onOpenChange}
      >
        Items
      </RecordDrawer>
    </UiMessagesProvider>,
  )
  expect(fireEvent(window, new Event('beforeunload', { cancelable: true }))).toBe(false)
  await user.click(screen.getByRole('button', { name: 'Close' }))
  expect(onOpenChange).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Discard changes' }))
  expect(onOpenChange).toHaveBeenCalledWith(false)
  unmount()
  expect(fireEvent(window, new Event('beforeunload', { cancelable: true }))).toBe(true)
})
it('announces recoverable errors and never renders children on denied access', async () => {
  const retry = vi.fn()
  const view = (status: 'loading' | 'ready' | 'error' | 'denied' | 'empty') => (
    <UiMessagesProvider locale="ca">
      <DataState status={status} onRetry={retry}>
        Content
      </DataState>
    </UiMessagesProvider>
  )
  const { rerender } = render(view('error'))
  await userEvent.click(screen.getByRole('button', { name: 'Torna-ho a provar' }))
  expect(retry).toHaveBeenCalledOnce()
  for (const status of ['loading', 'empty', 'denied'] as const) {
    rerender(view(status))
    expect(screen.queryByText('Content')).toBeNull()
  }
  rerender(view('ready'))
  expect(screen.getByText('Content')).toBeTruthy()
})
