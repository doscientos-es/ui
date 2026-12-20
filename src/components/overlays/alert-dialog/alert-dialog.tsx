import * as React from 'react'
import { type ModalOverlayProps } from 'react-aria-components'

import { useUiMessages } from '../../../foundations/ui-messages/ui-messages'
import { cn } from '../../../utils/cn'
import { Button } from '../../actions/button/button'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '../dialog/dialog'
import { OverlayHeader, type OverlayHeaderProps } from '../shared/overlay-header'

/* oxlint-disable jsx-a11y/no-autofocus -- Focus the safe action inside a focus-managed confirmation modal, not on page load. */

export type AlertDialogProps = OverlayHeaderProps & {
  children: React.ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Controlled confirmation dialog. Supply a title or compose with {@link AlertDialogContent}. */
export function AlertDialog({ children, open, onOpenChange, ...headerProps }: AlertDialogProps) {
  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      {'title' in headerProps || 'description' in headerProps ? (
        <AlertDialogContent {...headerProps}>{children}</AlertDialogContent>
      ) : (
        children
      )}
    </DialogRoot>
  )
}

/** @deprecated AlertDialogContent already provides the required portal. */
export function AlertDialogPortal({ children }: { children?: React.ReactNode }) {
  return <DialogPortal>{children}</DialogPortal>
}

export function AlertDialogTrigger({
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'onPress'>) {
  return (
    <DialogTrigger data-slot="alert-dialog-trigger" {...props}>
      {children}
    </DialogTrigger>
  )
}

/** @deprecated AlertDialogContent already provides the required overlay. */
export function AlertDialogOverlay({
  className,
  ...props
}: Omit<ModalOverlayProps, 'children' | 'className' | 'isOpen' | 'onOpenChange'> & {
  className?: string
}) {
  return <DialogOverlay data-slot="alert-dialog-overlay" className={className} {...props} />
}

export type AlertDialogContentProps = OverlayHeaderProps & {
  children?: React.ReactNode
  className?: string
  size?: 'default' | 'sm'
}

export function AlertDialogContent({
  className,
  size = 'default',
  children,
  title,
  description,
  headerClassName,
}: AlertDialogContentProps) {
  return (
    <DialogContent
      contentSlot="alert-dialog-content"
      overlaySlot="alert-dialog-overlay"
      role="alertdialog"
      isDismissable={false}
      showCloseButton={false}
      size="sm"
      className={cn(size === 'sm' && 'max-w-[20rem]', className)}
    >
      <OverlayHeader
        slotPrefix="alert-dialog"
        title={title}
        description={description}
        headerClassName={cn('text-center sm:text-left', headerClassName)}
      />
      {children}
    </DialogContent>
  )
}

export function AlertDialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <DialogHeader
      data-slot="alert-dialog-header"
      className={cn('flex flex-col gap-2 text-center sm:text-left', className)}
      {...props}
    />
  )
}

export function AlertDialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <DialogFooter data-slot="alert-dialog-footer" className={cn(className)} {...props} />
}

export function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogTitle>) {
  return <DialogTitle data-slot="alert-dialog-title" className={cn(className)} {...props} />
}

export function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescription>) {
  return (
    <DialogDescription data-slot="alert-dialog-description" className={cn(className)} {...props} />
  )
}

export function AlertDialogAction({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button data-slot="alert-dialog-action" className={cn(className)} {...props} />
}

export function AlertDialogCancel({
  children,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'onPress'>) {
  const { common } = useUiMessages()
  return (
    <DialogClose asChild>
      <Button
        data-slot="alert-dialog-cancel"
        variant="outline"
        autoFocus
        onClick={onClick}
        {...props}
      >
        {children ?? common.cancel}
      </Button>
    </DialogClose>
  )
}
