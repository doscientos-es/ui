import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { UiMessagesProvider } from '../../../foundations/ui-messages/ui-messages'
import { Pagination } from './pagination'

describe('Pagination', () => {
  it('translates page controls and the summary through the shared catalog', () => {
    const dataTable = {
      pagination: 'Paginació',
      previousPage: 'Pàgina anterior',
      nextPage: 'Pàgina següent',
      page: (page: number, total: number | null) =>
        total === null ? `Pàgina ${page}` : `Pàgina ${page} de ${total}`,
    }
    render(
      <UiMessagesProvider messages={{ dataTable }}>
        <Pagination page={2} pageCount={3} onPageChange={vi.fn()} />
      </UiMessagesProvider>,
    )
    expect(screen.getByRole('navigation', { name: 'Paginació' })).toBeTruthy()
    expect(screen.getByText('Pàgina 2 de 3')).toBeTruthy()
    for (const name of ['Pàgina anterior', 'Pàgina 2', 'Pàgina següent']) {
      expect(screen.getByRole('button', { name })).toBeTruthy()
    }
  })

  it('uses legacy navigation translations and honors explicit page-level overrides', () => {
    const labels = { previous: 'Enrere', next: 'Endavant' }
    const { rerender } = render(
      <UiMessagesProvider messages={{ dataTable: labels }}>
        <Pagination page={2} pageCount={3} onPageChange={vi.fn()} />
      </UiMessagesProvider>,
    )
    expect(screen.getByRole('button', { name: 'Enrere' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Endavant' })).toBeTruthy()

    rerender(
      <UiMessagesProvider messages={{ dataTable: { ...labels, nextPage: 'Pàgina següent' } }}>
        <Pagination page={2} pageCount={3} onPageChange={vi.fn()} />
      </UiMessagesProvider>,
    )
    expect(screen.getByRole('button', { name: 'Enrere' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Pàgina següent' })).toBeTruthy()
  })

  it('labels pages, uses custom summaries and abbreviates long ranges', () => {
    render(
      <Pagination
        ariaLabel="Paginación de clientes"
        page={4}
        pageCount={8}
        onPageChange={vi.fn()}
        summary="Mostrando 31–40 de 80"
      />,
    )

    expect(screen.getByRole('navigation', { name: 'Paginación de clientes' })).toBeTruthy()
    expect(screen.getByText('Mostrando 31–40 de 80')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Página 4' }).getAttribute('aria-current')).toBe(
      'page',
    )
    expect(screen.getAllByText('…')).toHaveLength(2)
  })

  it('clamps invalid external pages before rendering or changing pages', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={0} pageCount={3} onPageChange={onPageChange} />)

    expect(screen.getByRole('button', { name: 'Página 1' }).getAttribute('aria-current')).toBe(
      'page',
    )
    await user.click(screen.getByRole('button', { name: 'Página siguiente' }))

    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('styles the normalized current page rather than the raw input', () => {
    render(<Pagination page={0} pageCount={3} onPageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Página 1' }).getAttribute('data-variant')).toBe(
      'secondary',
    )
  })

  it.each([NaN, Infinity, -1, 1.5])('normalizes siblingCount %s to integer pages', (siblings) => {
    render(<Pagination page={4} pageCount={8} siblingCount={siblings} onPageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Página 4' }).getAttribute('aria-current')).toBe(
      'page',
    )
    for (const button of screen.getAllByRole('button')) {
      expect(button.getAttribute('aria-label')).not.toMatch(/Página [0-9]+\.[0-9]+/)
    }
  })
})
