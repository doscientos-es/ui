import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import { EntityPicker } from './entity-picker'

it('aborts superseded searches and selects only a current result', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  let signal: AbortSignal | undefined
  let finish: (items: { name: string }[]) => void = () => {}
  const search = vi.fn((term: string, request: AbortSignal) => {
    if (term === 'a') {
      signal = request
      return new Promise<{ name: string }[]>((resolve) => {
        finish = resolve
      })
    }
    return Promise.resolve([{ name: 'Ada' }])
  })
  render(
    <EntityPicker
      label="Persona"
      selected={null}
      scopeKey="one"
      search={search}
      debounceMs={1}
      getItemKey={(row) => row.name}
      getItemLabel={(row) => row.name}
      onChange={onChange}
    />,
  )
  const input = screen.getByRole('combobox')
  await user.type(input, 'a')
  await waitFor(() => expect(search).toHaveBeenCalledOnce())
  await user.type(input, 'd')
  expect(signal?.aborted).toBe(true)
  finish([{ name: 'Anna' }])
  const option = await screen.findByRole('option', { name: 'Ada' })
  expect(screen.queryByRole('option', { name: 'Anna' })).toBeNull()
  await user.click(option)
  expect(onChange).toHaveBeenCalledWith({ name: 'Ada' })
})

it('allows retry and clears the old search when switching data sources', async () => {
  const user = userEvent.setup()
  const search = vi
    .fn()
    .mockRejectedValueOnce(new Error())
    .mockResolvedValue([{ name: 'Marta' }])
  const picker = (scopeKey: string) => (
    <EntityPicker<{ name: string }>
      label="Client"
      selected={null}
      scopeKey={scopeKey}
      search={search}
      minLength={2}
      debounceMs={1}
      getItemKey={(row) => row.name}
      getItemLabel={(row) => row.name}
      onChange={vi.fn()}
    />
  )
  const { rerender } = render(picker('a'))
  const input = screen.getByRole('combobox')
  await user.type(input, 'M')
  expect(search).not.toHaveBeenCalled()
  await user.type(input, 'a')
  await user.click(await screen.findByRole('button', { name: 'Reintentar' }))
  await waitFor(() => expect(search).toHaveBeenCalledTimes(2))
  rerender(picker('b'))
  expect(screen.getByRole('combobox')).toHaveProperty('value', '')
})
