import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { UiMessagesProvider } from '../../../foundations/ui-messages/ui-messages'
import { FieldChanges } from './field-changes'

describe('FieldChanges', () => {
  it('distinguishes absent, null, empty string, false and zero', () => {
    render(
      <FieldChanges
        changes={[
          { id: 'one', label: 'Importe', after: 0 },
          { id: 'two', label: 'Estado', before: null, after: false },
          { id: 'three', label: 'Comentario', before: '', after: 'Texto' },
        ]}
      />,
    )
    for (const value of ['No existía', 'Sin valor', 'Texto vacío', 'No', '0', 'Texto']) {
      expect(screen.getByText(value)).toBeTruthy()
    }
  })
  it('does not render a marker’s values even when malformed input includes them', () => {
    render(
      <FieldChanges
        changes={[
          {
            id: 'secret',
            label: 'Nota',
            changed: true,
            before: 'confidencial',
            after: 'privado',
          } as never,
        ]}
      />,
    )
    expect(screen.getByText('Campo modificado')).toBeTruthy()
    expect(screen.queryByText('confidencial')).toBeNull()
    expect(screen.queryByText('privado')).toBeNull()
  })
  it('preserves exact decimal strings and supports domain formatting and locale', () => {
    render(
      <UiMessagesProvider locale="ca">
        <FieldChanges
          changes={[
            {
              id: 'price',
              label: 'Preu',
              before: '123.00000000000000001',
              after: '124.00000000000000002',
            },
          ]}
          formatValue={(value) => `${value} €`}
        />
      </UiMessagesProvider>,
    )
    expect(screen.getByText('Abans')).toBeTruthy()
    expect(screen.getByText('Després')).toBeTruthy()
    expect(screen.getByText('123.00000000000000001 €')).toBeTruthy()
    expect(screen.getByText('124.00000000000000002 €')).toBeTruthy()
  })
  it('does not render an empty list', () => {
    const { container } = render(<FieldChanges changes={[]} />)
    expect(container.firstChild).toBeNull()
  })
})
