import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDays, House, Settings, Users, Wallet } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'

import { WorkspaceShell, type WorkspaceNavGroup } from './workspace-shell'

const groups: WorkspaceNavGroup[] = [
  {
    id: 'main',
    label: 'Trabajo',
    items: [
      { id: 'home', label: 'Resumen', href: '/', icon: <House />, active: true },
      { id: 'clients', label: 'Clientes', href: '/clientes', icon: <Users /> },
      { id: 'jobs', label: 'Trabajos', href: '/trabajos', icon: <CalendarDays /> },
      { id: 'invoices', label: 'Facturas', mobileLabel: 'Cobros', href: '/f', icon: <Wallet /> },
      { id: 'settings', label: 'Ajustes', href: '/ajustes', icon: <Settings /> },
    ],
  },
]

function renderShell(props: Partial<React.ComponentProps<typeof WorkspaceShell>> = {}) {
  return render(
    <WorkspaceShell groups={groups} brand={<span>Marca</span>} {...props}>
      <p>Contenido</p>
    </WorkspaceShell>,
  )
}

describe('WorkspaceShell', () => {
  it('lets keyboard users focus the scroll region even when its content is static', () => {
    renderShell()
    expect(screen.getByText('Contenido').closest('#main-content')?.getAttribute('tabindex')).toBe(
      '0',
    )
  })

  it('shows every destination in the sidebar and only four plus search in the phone bar', () => {
    renderShell({ onSearch: () => {} })

    const sidebar = screen.getByRole('navigation', { name: 'Navegación principal' })
    expect(within(sidebar).getAllByRole('link')).toHaveLength(5)
    expect(
      within(sidebar).getByRole('link', { name: 'Resumen' }).getAttribute('aria-current'),
    ).toBe('page')

    const mobile = screen.getByRole('navigation', { name: 'Navegación móvil' })
    expect(within(mobile).getAllByRole('link')).toHaveLength(4)
    expect(within(mobile).getByRole('link', { name: 'Cobros' })).toBeTruthy()
    expect(within(mobile).queryByRole('link', { name: 'Ajustes' })).toBeNull()
    expect(within(mobile).getByRole('button', { name: /Buscar/ })).toBeTruthy()
  })

  it('opens search from the desktop field and the phone tab', async () => {
    const onSearch = vi.fn()
    const user = userEvent.setup()
    renderShell({ onSearch })

    await user.click(screen.getByRole('button', { name: /Buscar…/ }))
    await user.click(screen.getByRole('button', { name: 'Buscar y ver todas las secciones' }))

    expect(onSearch).toHaveBeenCalledTimes(2)
  })

  it('honours explicit phone destinations and omits search when no handler is given', () => {
    renderShell({ mobileItemIds: ['settings', 'home'] })

    const mobile = screen.getByRole('navigation', { name: 'Navegación móvil' })
    expect(
      within(mobile)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Ajustes', 'Resumen'])
    expect(screen.queryByRole('button', { name: /Buscar/ })).toBeNull()
  })
})
