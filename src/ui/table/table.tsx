import type * as React from 'react'

import { cn } from '../../lib/cn'
import { useUiMessages } from '../ui-messages/ui-messages'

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
  density = 'comfortable',
  ...props
}: TableProps) {
  return (
    <div
      data-slot="table-container"
      {...containerProps}
      className={cn('relative w-full overflow-x-auto', containerClassName)}
    >
      <table
        data-slot="table"
        data-density={density}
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
export function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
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
