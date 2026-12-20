import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

import { useUiLocale } from '../../../foundations/ui-messages/ui-messages'
import { Button, type ButtonProps } from '../button/button'

export type SubmitButtonProps = Omit<ButtonProps, 'type'> & {
  children: ReactNode
}

/** Submit button that disables itself and announces progress while a form is pending. */
export function SubmitButton({
  pendingLabel,
  children,
  isPending,
  size = 'sm',
  ...props
}: SubmitButtonProps) {
  const { labels } = useUiLocale()
  const { pending } = useFormStatus()
  return (
    <Button
      size={size}
      {...props}
      type="submit"
      isPending={pending || isPending}
      pendingLabel={pendingLabel ?? labels.saving}
    >
      {children}
    </Button>
  )
}
