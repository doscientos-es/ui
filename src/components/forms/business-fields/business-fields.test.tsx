import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { UiMessagesProvider } from '../../../foundations/ui-messages/ui-messages'
import { MoneyField, PercentageField, NifField, PhoneField } from './business-fields'

it('formats major units and ratios and preserves document and telephone strings', () => {
  render(
    <UiMessagesProvider locale="en">
      <MoneyField label="Amount" defaultValue={10.25} />
      <PercentageField label="Rate" defaultValue={0.21} />
      <NifField label="Document" defaultValue="01234567A" />
      <PhoneField label="Phone" defaultValue="+34 600 000 000" />
    </UiMessagesProvider>,
  )
  expect(screen.getByLabelText('Amount')).toHaveProperty('value', '€10.25')
  expect(screen.getByLabelText('Rate')).toHaveProperty('value', '21%')
  expect(screen.getByLabelText('Document')).toHaveProperty('value', '01234567A')
  expect(screen.getByLabelText('Phone')).toHaveProperty('type', 'tel')
})
