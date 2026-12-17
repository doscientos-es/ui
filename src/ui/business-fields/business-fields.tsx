import type { ReactNode } from 'react'
import {
  NumberField,
  Input,
  Label,
  Text,
  FieldError,
  type NumberFieldProps,
} from 'react-aria-components'

import { cn } from '../../lib/cn'
import { textControlClassName } from '../../lib/text-control'
import { TextField, type TextFieldProps } from '../text-field/text-field'

export type DecimalFieldProps = Omit<
  NumberFieldProps,
  'children' | 'formatOptions' | 'className'
> & { label: ReactNode; description?: ReactNode; errorMessage?: ReactNode; className?: string }
function DecimalField({
  label,
  description,
  errorMessage,
  className,
  isInvalid,
  ...props
}: DecimalFieldProps & { formatOptions: Intl.NumberFormatOptions }) {
  return (
    <NumberField
      {...props}
      isInvalid={isInvalid ?? Boolean(errorMessage)}
      className={cn('grid min-w-0 gap-1.5', className)}
    >
      <Label className="text-sm font-medium">{label}</Label>
      <Input className={cn(textControlClassName, 'h-9 px-2.5 tabular-nums')} />
      {description && (
        <Text slot="description" className="text-muted-foreground text-xs">
          {description}
        </Text>
      )}
      <FieldError className="text-destructive text-xs">{errorMessage}</FieldError>
    </NumberField>
  )
}

/** Values use major currency units. Decimals default to the currency precision. */
export function MoneyField({
  currency = 'EUR',
  ...props
}: DecimalFieldProps & { currency?: string }) {
  return <DecimalField {...props} formatOptions={{ style: 'currency', currency }} />
}

/** Values are ratios. For example, 0.21 is rendered as 21%. */
export function PercentageField(props: DecimalFieldProps) {
  return <DecimalField {...props} formatOptions={{ style: 'percent', maximumFractionDigits: 4 }} />
}

export function PhoneField(props: TextFieldProps) {
  return <TextField autoComplete="tel" {...props} type="tel" inputMode="tel" />
}

/** Format only. The app verifies the check digit and the document type. */
export function NifField(props: TextFieldProps) {
  return (
    <TextField
      autoCapitalize="characters"
      maxLength={9}
      pattern="[A-Za-z0-9]{9}"
      {...props}
      type="text"
    />
  )
}
