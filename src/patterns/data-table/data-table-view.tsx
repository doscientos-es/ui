import type { RowData } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '../../components/actions/button/button'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableLoading,
  TableRow,
  type TableProps,
} from '../../components/data-display/table/table'
import { useUiMessages, type UiMessages } from '../../foundations/ui-messages/ui-messages'
import { cn } from '../../utils/cn'
import { columnStyle, type TableLayout } from './column-layout'
import type { DataTableInstance } from './use-data-table'

export type DataTableLabels = UiMessages['dataTable']

export type DataTableProps<T extends RowData> = Omit<TableProps, 'children' | 'aria-busy'> & {
  table: DataTableInstance<T>
  caption?: ReactNode
  layout?: TableLayout
  stickyHeader?: boolean
  /** Opt-in fixed-height rows. Provide the actual rendered row height in pixels. */
  virtualRows?: { rowHeight: number; viewportHeight: number }
  renderColumnAction?: (id: string) => ReactNode
  onRowOpen?: (record: T) => void
  highlightedRowId?: string
  /** Summary is rendered as a single spanning footer. The app supplies scoped totals. */
  summary?: ReactNode
  loading?: boolean
  loadingContent?: ReactNode
  emptyContent?: ReactNode
  labels?: Partial<DataTableLabels>
  /** Replace the built-in pager or return null when paginating elsewhere. */
  renderPagination?: (table: DataTableInstance<T>) => ReactNode
}

/** Renders a TanStack table with native table semantics and keyboard-operable controls. */
export function DataTable<T extends RowData>({
  table,
  caption,
  layout,
  virtualRows,
  containerProps,
  stickyHeader = Boolean(virtualRows),
  renderColumnAction,
  containerClassName,
  density,
  onRowOpen,
  highlightedRowId,
  summary,
  loading = false,
  loadingContent,
  emptyContent,
  labels,
  renderPagination,
  ...props
}: DataTableProps<T>) {
  const { dataTable } = useUiMessages()
  const rows = table.getRowModel().rows
  const colSpan = Math.max(1, table.getVisibleLeafColumns().length)

  const [offset, setOffset] = useState(0)
  const virtual =
    virtualRows &&
    Number.isFinite(virtualRows.rowHeight) &&
    virtualRows.rowHeight > 0 &&
    Number.isFinite(virtualRows.viewportHeight) &&
    virtualRows.viewportHeight > 0
      ? virtualRows
      : undefined
  const height = virtual?.rowHeight ?? 1
  const size = virtual ? Math.ceil(virtual.viewportHeight / height) + 12 : rows.length
  const start = virtual
    ? Math.min(Math.max(0, rows.length - size), Math.max(0, Math.floor(offset / height) - 6))
    : 0
  const end = Math.min(rows.length, start + size)
  const headerCount = table.getHeaderGroups().length
  function spacer(count: number) {
    return count > 0 ? (
      <tr aria-hidden="true">
        <td style={{ height: count * height, padding: 0, border: 0 }} colSpan={colSpan}>
          {null}
        </td>
      </tr>
    ) : null
  }
  function cellProps(id: string) {
    const side = layout?.left === id ? 'left' : layout?.right === id ? 'right' : undefined
    return {
      style: columnStyle(layout, id),
      className: cn(
        side && 'bg-background z-10 md:sticky',
        side === 'left' && 'left-0',
        side === 'right' && 'right-0',
      ),
    }
  }
  return (
    <>
      <Table
        aria-rowcount={virtual ? rows.length + headerCount : undefined}
        containerProps={
          virtual
            ? {
                ...containerProps,
                style: { ...containerProps?.style, maxHeight: virtual.viewportHeight },
                onScroll: (event) => {
                  setOffset(event.currentTarget.scrollTop)
                  containerProps?.onScroll?.(event)
                },
              }
            : containerProps
        }
        density={layout?.density ?? density}
        containerClassName={cn(stickyHeader && 'max-h-[65dvh] overflow-auto', containerClassName)}
        aria-busy={loading || undefined}
        {...props}
      >
        {caption !== undefined && caption !== null && <TableCaption>{caption}</TableCaption>}
        <TableHeader className={stickyHeader ? 'bg-background sticky top-0 z-20' : undefined}>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted()
                const canSort =
                  !header.isPlaceholder && !header.subHeaders.length && header.column.getCanSort()
                const primarySort = canSort && header.column.getSortIndex() === 0
                const SortIcon =
                  sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown
                return (
                  <TableHead
                    key={header.id}
                    {...(!header.isPlaceholder && !header.subHeaders.length
                      ? cellProps(header.column.id)
                      : {})}
                    colSpan={header.colSpan}
                    scope={!header.isPlaceholder && !header.subHeaders.length ? 'col' : undefined}
                    aria-sort={
                      primarySort ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                  >
                    {canSort ? (
                      <button
                        type="button"
                        className="focus-visible:outline-ring inline-flex items-center gap-1.5 rounded-sm text-left focus-visible:outline-2"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        <SortIcon aria-hidden="true" className="size-3.5 shrink-0" />
                      </button>
                    ) : header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                    {!header.isPlaceholder &&
                      !header.subHeaders.length &&
                      renderColumnAction?.(header.column.id)}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {spacer(start)}
          {(virtual ? rows.slice(start, end) : rows).map((row, index) => (
            <TableRow
              aria-rowindex={virtual ? start + index + headerCount + 1 : undefined}
              style={virtual ? { height } : undefined}
              key={row.id}
              highlighted={highlightedRowId === row.id}
              onOpen={onRowOpen ? () => onRowOpen(row.original) : undefined}
              data-state={row.getIsSelected() ? 'selected' : undefined}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} {...cellProps(cell.column.id)}>
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
          {spacer(rows.length - end)}
          {!rows.length &&
            (loading ? (
              <TableLoading colSpan={colSpan}>{loadingContent}</TableLoading>
            ) : (
              <TableEmpty colSpan={colSpan}>{emptyContent}</TableEmpty>
            ))}
        </TableBody>
        {summary !== null && summary !== undefined && (
          <tfoot>
            <TableRow>
              <TableCell className="font-medium tabular-nums" colSpan={colSpan}>
                {summary}
              </TableCell>
            </TableRow>
          </tfoot>
        )}
      </Table>
      {renderPagination ? (
        renderPagination(table)
      ) : (
        <DataTablePagination table={table} labels={{ ...dataTable, ...labels }} />
      )}
    </>
  )
}

export function DataTablePagination<T extends RowData>({
  table,
  labels,
}: {
  table: DataTableInstance<T>
  labels: DataTableLabels
}) {
  const pageCount = table.getPageCount()
  if (pageCount >= 0 && pageCount <= 1 && !table.getCanPreviousPage()) return null
  return (
    <nav
      aria-label={labels.pagination}
      className="flex flex-wrap items-center justify-end gap-2 py-2"
    >
      <output className="text-muted-foreground mr-2 text-sm">
        {labels.page(table.state.pagination.pageIndex + 1, pageCount < 0 ? null : pageCount)}
      </output>
      <Button
        variant="outline"
        size="sm"
        isDisabled={!table.getCanPreviousPage()}
        onPress={() => table.previousPage()}
      >
        {labels.previous}
      </Button>
      <Button
        variant="outline"
        size="sm"
        isDisabled={!table.getCanNextPage()}
        onPress={() => table.nextPage()}
      >
        {labels.next}
      </Button>
    </nav>
  )
}
