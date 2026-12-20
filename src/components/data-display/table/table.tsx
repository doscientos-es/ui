import type * as React from 'react'

import { useUiMessages } from '../../../foundations/ui-messages/ui-messages'
import { useUiSettings } from '../../../foundations/ui-settings'
import { cn } from '../../../utils/cn'
import { activateTableRow } from './row-activation'

export type TableProps = React.ComponentProps<'table'> & {
  containerClassName?: string
  containerProps?: Pick<React.ComponentProps<'div'>, 'onScroll' | 'style' | 'ref'>
  density?: 'compact' | 'comfortable'
}

/** Presentational table primitives. Sorting, pagination and data state stay in the application. */
export function Table({
  className,
  containerClassName,
  containerProps,
  density,
  ...props
}: TableProps) {
  const settings = useUiSettings()
  return (
    <div
      data-slot="table-container"
      {...containerProps}
      className={cn('relative w-full overflow-x-auto', containerClassName)}
    >
      <table
        data-slot="table"
        data-density={density ?? settings.density}
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  )
}

export function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('[&_tr]:border-b', className)} {...props} />
}
export function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
}
export type TableRowProps = React.ComponentProps<'tr'> & {
  onOpen?: () => void
  highlighted?: boolean
}
export function TableRow({ className, onClick, onOpen, highlighted, ...props }: TableRowProps) {
  return (
    <tr
      data-slot="table-row"
      data-highlighted={highlighted || undefined}
      onClick={
        onOpen
          ? (event) => {
              onClick?.(event)
              activateTableRow(event, onOpen)
            }
          : onClick
      }
      className={cn(
        onOpen && 'focus-within:bg-muted/50 cursor-pointer',
        'border-border hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors',
        className,
      )}
      {...props}
    />
  )
}
export function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'text-muted-foreground h-11 px-3 text-left align-middle text-xs font-semibold tracking-wide uppercase [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  )
}
export function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'px-3 py-3.5 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  )
}
export function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('text-muted-foreground mt-4 text-sm', className)}
      {...props}
    />
  )
}

export function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        'border-border bg-muted/50 border-t font-medium [&>tr]:last:border-b-0',
        className,
      )}
      {...props}
    />
  )
}

export function TableToolbar({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="table-toolbar"
      className={cn('flex flex-wrap items-center justify-between gap-2 py-2', className)}
      {...props}
    />
  )
}

/** Aligns comparable values and keeps their glyph widths stable. */
export function TableNumber({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="table-number"
      className={cn('block text-right font-medium tabular-nums', className)}
      {...props}
    />
  )
}
export function TableEmpty({
  colSpan = 1,
  className,
  children,
}: {
  colSpan?: number
  className?: string
  children?: React.ReactNode
}) {
  const { common } = useUiMessages()
  return (
    <TableRow data-slot="table-empty">
      <TableCell
        colSpan={colSpan}
        className={cn('text-muted-foreground h-24 text-center', className)}
      >
        {children ?? common.noResults}
      </TableCell>
    </TableRow>
  )
}
export function TableLoading({
  colSpan = 1,
  className,
  children,
}: {
  colSpan?: number
  className?: string
  children?: React.ReactNode
}) {
  const { table } = useUiMessages()
  return (
    <TableRow data-slot="table-loading" aria-busy="true">
      <TableCell
        colSpan={colSpan}
        className={cn('text-muted-foreground h-24 text-center', className)}
      >
        {children ?? table.loading}
      </TableCell>
    </TableRow>
  )
}

export function NavigableTableRow(props: TableRowProps & { onOpen: () => void }) {
  return <TableRow {...props} />
}
