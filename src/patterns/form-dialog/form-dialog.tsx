'use client'

import {
  type ComponentProps,
  type FormEventHandler,
  type ReactNode,
  useEffect,
  useState,
} from 'react'

import { Button } from '../../components/actions/button/button'
import { SubmitButton } from '../../components/actions/submit-button/submit-button'
import { ConfirmDialog } from '../../components/overlays/confirm-dialog/confirm-dialog'
import {
  DialogContent,
  DialogFooter,
  DialogRoot,
  type DialogSize,
} from '../../components/overlays/dialog/dialog'
import { OverlayHeader } from '../../components/overlays/shared/overlay-header'
import { useUiMessages } from '../../foundations/ui-messages/ui-messages'
import { cn } from '../../utils/cn'

export type FormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children: ReactNode
  /** Receives the native form event after preventDefault; the app owns saving and closing. */
  onSubmit: FormEventHandler<HTMLFormElement>
  submitLabel?: string
  cancelLabel?: string
  pendingLabel?: string
  /** Blocks submission and every dismissal path while the app is saving. */
  isPending?: boolean
  isSubmitDisabled?: boolean
  /** Ask before dismissing edits that the application has not saved. */
  isDirty?: boolean
  /** Override the copy used when confirming the dismissal of unsaved edits. */
  discardConfirmation?: {
    title?: string
    description?: ReactNode
    confirmLabel?: string
    cancelLabel?: string
  }
  size?: DialogSize
  className?: string
  /** Layout belongs to the fields, not the dialog; defaults to a single column. */
  bodyClassName?: string
  /** Outside dismissal is opt-in to avoid losing edits accidentally. */
  isDismissable?: boolean
  /** Native attributes and ref for validation, FormData and dirty tracking. */
  formProps?: Omit<ComponentProps<'form'>, 'children' | 'onSubmit' | 'action'>
}

/** Controlled create/edit surface composed from Dialog and SubmitButton. */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  submitLabel: submitLabelProp,
  cancelLabel: cancelLabelProp,
  pendingLabel,
  isPending = false,
  isSubmitDisabled = false,
  isDirty = false,
  discardConfirmation,
  size = 'md',
  className,
  bodyClassName,
  isDismissable = false,
  formProps,
}: FormDialogProps) {
  const { common, formDialog } = useUiMessages()
  const submitLabel = submitLabelProp ?? formDialog.submit
  const cancelLabel = cancelLabelProp ?? common.cancel
  const [discardOpen, setDiscardOpen] = useState(false)

  useEffect(() => {
    if (!open || !isDirty || isPending) setDiscardOpen(false)
  }, [open, isDirty, isPending])

  function requestOpenChange(nextOpen: boolean) {
    if (isPending && !nextOpen) return
    if (!nextOpen && isDirty) setDiscardOpen(true)
    else onOpenChange(nextOpen)
  }

  return (
    <>
      <DialogRoot open={open} onOpenChange={requestOpenChange}>
        <DialogContent
          size={size}
          className={cn('grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden p-0', className)}
          isDismissable={isDismissable && !isPending}
          isKeyboardDismissDisabled={isPending}
          showCloseButton={!isPending}
        >
          <form
            {...formProps}
            data-slot="form-dialog"
            aria-busy={isPending || undefined}
            className={cn('flex min-h-0 flex-col', formProps?.className)}
            onSubmit={(event) => {
              event.preventDefault()
              if (!isPending && !isSubmitDisabled) onSubmit(event)
            }}
          >
            <OverlayHeader
              slotPrefix="dialog"
              title={title}
              description={description}
              headerClassName="shrink-0 px-6 pt-6"
            />
            <div
              data-slot="form-dialog-body"
              className={cn(
                'grid min-h-0 flex-1 gap-4 overflow-y-auto overscroll-contain px-6 py-5',
                bodyClassName,
              )}
            >
              {children}
            </div>
            <DialogFooter className="m-0 shrink-0">
              <Button
                variant="outline"
                isDisabled={isPending}
                onPress={() => requestOpenChange(false)}
              >
                {cancelLabel}
              </Button>
              <SubmitButton
                size="default"
                isPending={isPending}
                pendingLabel={pendingLabel}
                isDisabled={isSubmitDisabled}
              >
                {submitLabel}
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </DialogRoot>
      <ConfirmDialog
        open={open && isDirty && !isPending && discardOpen}
        onOpenChange={setDiscardOpen}
        title={discardConfirmation?.title ?? formDialog.discardTitle}
        description={discardConfirmation?.description ?? formDialog.discardDescription}
        confirmLabel={discardConfirmation?.confirmLabel ?? formDialog.discardConfirm}
        cancelLabel={discardConfirmation?.cancelLabel ?? formDialog.discardCancel}
        destructive
        onConfirm={() => {
          if (isPending) return
          setDiscardOpen(false)
          onOpenChange(false)
        }}
      />
    </>
  )
}
