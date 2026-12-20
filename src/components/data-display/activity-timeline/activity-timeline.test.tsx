import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import { UiMessagesProvider } from '../../../foundations/ui-messages/ui-messages'
import {
  ActivityActor,
  ActivityOutcomeBadge,
  ActivityTimeline,
  type ActivityTimelineItem,
} from './activity-timeline'

const events: ActivityTimelineItem[] = [
  {
    id: '1',
    title: 'Actualizó tarifa',
    occurredAt: '2026-12-20T23:30:00Z',
    actor: { name: 'Lía', kind: 'ai' },
    onBehalfOf: 'Pol',
    entity: 'Tarifa 1',
    location: 'Mataró',
    source: 'IA',
    outcome: 'success',
    changes: [{ id: 'price', label: 'Precio', before: '125,00 €', after: '140,00 €' }],
  },
  {
    id: '2',
    title: 'Envió email',
    occurredAt: '2026-12-20T22:30:00Z',
    actor: { name: 'Gerard' },
    outcome: 'failure',
    details: 'Proveedor no disponible',
  },
]

it('displays actor and verified delegation separately, preserves order and hides details until expanded', async () => {
  const user = userEvent.setup()
  render(<ActivityTimeline events={events} timeZone="Europe/Madrid" />)
  expect(screen.getByText('Lía')).toBeTruthy()
  expect(screen.getByText('Pol')).toBeTruthy()
  expect(screen.getByText(/Tarifa 1 · Mataró · IA/)).toBeTruthy()
  expect(screen.getAllByRole('listitem')[0]?.textContent).toContain('Actualizó tarifa')
  expect(screen.queryByText('125,00 €')).toBeNull()
  const toggle = screen.getByRole('button', { name: 'Ver cambios: Actualizó tarifa' })
  await user.tab()
  expect(document.activeElement).toBe(toggle)
  await user.keyboard('{Enter}')
  expect(toggle.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByText('125,00 €')).toBeTruthy()
  expect(screen.getByText('140,00 €')).toBeTruthy()
  await user.keyboard('{Enter}')
  expect(screen.queryByText('125,00 €')).toBeNull()
})

it('groups by calendar day in the supplied timezone, and falls back for invalid dates', () => {
  const { rerender } = render(<ActivityTimeline events={events} timeZone="UTC" />)
  expect(screen.getAllByRole('list')).toHaveLength(1)
  rerender(<ActivityTimeline events={events} timeZone="Europe/Madrid" />)
  expect(screen.getAllByRole('list')).toHaveLength(2)
  rerender(
    <ActivityTimeline
      events={[{ id: 'invalid', title: 'Fecha inválida', occurredAt: 'invalid' }]}
      timeZone="Invalid/Zone"
    />,
  )
  expect(screen.getAllByText('Fecha no disponible')).toHaveLength(2)
})

it('never renders stale events in denied, error, loading or empty states', async () => {
  const retry = vi.fn()
  const { rerender } = render(<ActivityTimeline events={events} status="denied" />)
  expect(screen.queryByText('Actualizó tarifa')).toBeNull()
  expect(screen.getByText('Sin permiso para acceder a estos datos.')).toBeTruthy()
  rerender(<ActivityTimeline events={events} status="error" onRetry={retry} />)
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(retry).toHaveBeenCalledOnce()
  rerender(<ActivityTimeline events={events} status="loading" />)
  expect(screen.queryByText('Actualizó tarifa')).toBeNull()
  expect(screen.getByRole('status').querySelector('h2')?.textContent).toBe('Cargando')
  rerender(<ActivityTimeline events={[]} />)
  expect(screen.getByText('Todavía no hay actividad.')).toBeTruthy()
})

it('supports cursor pagination without inventing totals and preserves events on load-more error', async () => {
  const load = vi.fn()
  const { rerender } = render(
    <ActivityTimeline events={events} onLoadMore={load} loadMoreError="No se pudo cargar" />,
  )
  expect(screen.getByRole('alert').textContent).toContain('No se pudo cargar')
  expect(screen.getByText('Actualizó tarifa')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Cargar más' }))
  expect(load).toHaveBeenCalledOnce()
  rerender(<ActivityTimeline events={events} onLoadMore={load} isLoadingMore />)
  await userEvent.click(screen.getByRole('button', { name: 'Cargando' }))
  expect(load).toHaveBeenCalledOnce()
})

it('localizes outcome, unknown actor and detail controls; allows explicit actions', async () => {
  const user = userEvent.setup()
  render(
    <UiMessagesProvider locale="ca">
      <ActivityActor />
      <ActivityOutcomeBadge outcome="denied" />
      <ActivityTimeline
        events={[
          {
            id: '3',
            title: 'Enviament',
            occurredAt: '2026-12-20T10:00:00Z',
            details: 'Detall intern',
            action: <a href="/detail">Obre registre</a>,
          },
        ]}
      />
    </UiMessagesProvider>,
  )
  expect(screen.getAllByText('Autor desconegut')).toHaveLength(2)
  expect(screen.getByText('Denegada')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Detalls: Enviament' }))
  expect(screen.getByText('Detall intern')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Obre registre' }).getAttribute('href')).toBe('/detail')
})
