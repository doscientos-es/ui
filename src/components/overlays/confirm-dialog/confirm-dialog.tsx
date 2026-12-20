import type * as React from 'react'

import { useUiMessages } from '../../../foundations/ui-messages/ui-messages'
import { Button } from '../../actions/button/button'
import { AlertDialog, AlertDialogFooter } from '../alert-dialog/alert-dialog'

/* oxlint-disable jsx-a11y/no-autofocus -- Focus the safe action inside a focus-managed confirmation modal, not on page load. */

export type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  isPending?: boolean
  pendingLabel?: string
  onConfirm: () => void
}

/** Controlled confirmation dialog for irreversible actions. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  isPending = false,
  pendingLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const { common } = useUiMessages()
  return (
    <AlertDialog
      open={open}
      title={title}
      description={description}
      onOpenChange={(nextOpen) => {
        if (!isPending || nextOpen) onOpenChange(nextOpen)
      }}
    >
      <AlertDialogFooter>
        <Button
          variant="outline"
          autoFocus
          isDisabled={isPending}
          onPress={() => onOpenChange(false)}
        >
          {cancelLabel ?? common.cancel}
        </Button>
        <Button
          variant={destructive ? 'destructive' : 'default'}
          isPending={isPending}
          pendingLabel={pendingLabel}
          onPress={onConfirm}
        >
          {confirmLabel ?? common.confirm}
        </Button>
      </AlertDialogFooter>
    </AlertDialog>
  )
}
