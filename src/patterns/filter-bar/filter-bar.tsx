import type * as React from 'react'

import { Button } from '../../components/actions/button/button'
import { Popover } from '../../components/overlays/popover/popover'
import { useUiLocale, useUiMessages } from '../../foundations/ui-messages/ui-messages'
import { cn } from '../../utils/cn'

/** Flexible toolbar container for filter controls and active-filter chips. */
export function FilterBar({ className, ...props }: React.ComponentProps<'div'>) {
  const { labels } = useUiLocale()
  return (
    <div
      role="group"
      aria-label={labels.filters}
      data-slot="filter-bar"
      className={cn('flex flex-wrap items-center gap-2', className)}
      {...props}
    />
  )
}

/** Groups related filter controls inside FilterBar. */
export function FilterGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="filter-group"
      className={cn('flex flex-wrap items-center gap-2', className)}
      {...props}
    />
  )
}

/** Labels a group of currently active filters for assistive technology. */
export function ActiveFilters({ className, ...props }: React.ComponentProps<'div'>) {
  const { filterBar } = useUiMessages()
  return (
    <div
      role="group"
      data-slot="active-filters"
      aria-label={filterBar.active}
      className={cn('flex flex-wrap items-center gap-1.5', className)}
      {...props}
    />
  )
}

/** An active filter button. `onRemove` must update the application-owned filter state. */
export function FilterChip({
  children,
  onRemove,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'children' | 'onPress'> & {
  children: React.ReactNode
  onRemove: () => void
}) {
  const { filterBar } = useUiMessages()
  return (
    <Button
      data-filter-chip=""
      size="sm"
      variant="outline"
      aria-label={
        typeof children === 'string'
          ? filterBar.removeNamedFilter(children)
          : filterBar.removeFilter
      }
      onPress={onRemove}
      {...props}
    >
      {children} <span aria-hidden="true">×</span>
    </Button>
  )
}

export function FilterDisclosure({
  activeCount = 0,
  children,
  label,
}: {
  activeCount?: number
  children: React.ReactNode
  label?: string
}) {
  const { labels } = useUiLocale()
  const title = label ?? labels.filters
  return (
    <Popover
      placement="bottom start"
      title={title}
      className="w-80 max-w-[calc(100vw-2rem)] p-3"
      trigger={
        <Button type="button" size="sm" variant="outline" className="max-md:min-h-11">
          {title}
          {activeCount > 0 ? ' (' + activeCount + ')' : ''}
        </Button>
      }
    >
      <div className="flex max-h-[60dvh] flex-wrap gap-2 overflow-auto py-2">{children}</div>
    </Popover>
  )
}
