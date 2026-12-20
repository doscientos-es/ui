import { useEffect, useState, type ReactNode } from 'react'

import { LinkButton } from '../../components/actions/button/button'
import { ConfirmDialog } from '../../components/overlays/confirm-dialog/confirm-dialog'
import { Drawer, DrawerFooter } from '../../components/overlays/drawer/drawer'
import { useUiLocale, useUiMessages } from '../../foundations/ui-messages/ui-messages'

export function UnsavedChangesGuard({ dirty }: { dirty: boolean }) {
  useEffect(() => {
    if (!dirty) return
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  return null
}

export type RecordDrawerProps = {
  title: string
  description?: ReactNode
  children: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  href?: string
  actions?: ReactNode
  isDirty?: boolean
  isPending?: boolean
}
export function RecordDrawer({ open, ...props }: RecordDrawerProps) {
  return open ? <Panel {...props} /> : null
}
function Panel({
  title,
  description,
  children,
  onOpenChange,
  href,
  actions,
  isDirty = false,
  isPending = false,
}: Omit<RecordDrawerProps, 'open'>) {
  const [confirm, setConfirm] = useState(false)
  const { formDialog } = useUiMessages()
  const { labels } = useUiLocale()
  return (
    <>
      <UnsavedChangesGuard dirty={isDirty} />
      <Drawer
        open
        title={title}
        description={description}
        isDismissable={!isPending}
        isKeyboardDismissDisabled={isPending}
        showCloseButton={!isPending}
        className="data-[side=right]:w-full data-[side=right]:max-w-3xl"
        onOpenChange={(next) => {
          if (next || isPending) return
          if (isDirty) setConfirm(true)
          else onOpenChange(false)
        }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
        {(actions || href) && (
          <DrawerFooter>
            <div className="flex flex-wrap justify-end gap-2">
              {actions}
              {href && (
                <LinkButton href={href} isDisabled={isPending || isDirty} variant="outline">
                  {labels.detail}
                </LinkButton>
              )}
            </div>
          </DrawerFooter>
        )}
      </Drawer>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={formDialog.discardTitle}
        description={formDialog.discardDescription}
        confirmLabel={formDialog.discardConfirm}
        cancelLabel={formDialog.discardCancel}
        destructive
        isPending={isPending}
        onConfirm={() => {
          setConfirm(false)
          onOpenChange(false)
        }}
      />
    </>
  )
}
