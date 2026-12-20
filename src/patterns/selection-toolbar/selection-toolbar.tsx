import type * as React from 'react'

import { useUiLocale } from '../../foundations/ui-messages/ui-messages'
import { cn } from '../../utils/cn'

/** Announces the selected item count and displays application-owned bulk actions. */
export function SelectionToolbar({
  count,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & { count: number }) {
  const { labels } = useUiLocale()
  return (
    <div
      data-slot="selection-toolbar"
      className={cn(
        'bg-muted/40 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2',
        className,
      )}
      {...props}
    >
      <output aria-live="polite" className="text-sm font-medium">
        {count} {labels.selected}
      </output>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}
