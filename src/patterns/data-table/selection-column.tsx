import type { RowData } from '@tanstack/react-table'

import { SelectionCheckbox } from './selection-checkbox'
import type { DataTableColumn } from './use-data-table'

/** Adds row selection without changing the native table into an ARIA grid. */
export function createDataTableSelectionColumn<T extends RowData>({
  pageLabel,
  rowLabel,
}: {
  pageLabel?: string
  rowLabel?: (row: T) => string
} = {}): DataTableColumn<T> {
  return {
    id: 'selection',
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => (
      <SelectionCheckbox
        page
        aria-label={pageLabel}
        isDisabled={!table.getRowModel().rows.some((row) => row.getCanSelect())}
        isSelected={table.getIsAllPageRowsSelected()}
        isIndeterminate={table.getIsSomePageRowsSelected()}
        onChange={(selected) => table.toggleAllPageRowsSelected(selected)}
      />
    ),
    cell: ({ row }) => (
      <SelectionCheckbox
        aria-label={rowLabel?.(row.original)}
        isSelected={row.getIsSelected()}
        isDisabled={!row.getCanSelect()}
        onChange={(selected) => row.toggleSelected(selected)}
      />
    ),
  }
}
