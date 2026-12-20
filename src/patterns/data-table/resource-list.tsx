import type { RowData } from '@tanstack/react-table'
import type { ReactNode } from 'react'

import { DataState } from '../../components/feedback/data-view-state/data-view-state'
import { useUiMessages } from '../../foundations/ui-messages/ui-messages'
import { useIsMobile } from '../../hooks/use-is-mobile'
import { cn } from '../../utils/cn'
import { DataTable, DataTablePagination, type DataTableProps } from './data-table-view'
import { DataTableToolbar, type DataTableToolbarProps } from './table-filters'

export type ResourceCardContext = {
  selected: boolean
  canSelect: boolean
  toggleSelected: (selected: boolean) => void
}

export type ResourceListProps<T extends RowData> = Omit<DataTableProps<T>, 'title' | 'children'> & {
  title: string
  actions?: ReactNode
  filters?: DataTableToolbarProps
  selection?: ReactNode
  renderCard?: (record: T, context: ResourceCardContext) => ReactNode
  /** Controlled mobile preference; desktop always renders the table. */
  mobileView?: 'compact' | 'table'
  /** Optional contiguous rows instead of separated cards. */
  cardDensity?: 'compact' | 'comfortable'
  status?: 'ready' | 'error' | 'denied'
  message?: ReactNode
  onRetry?: () => void
}

/** Use the same row model and pager in both views. Cards supply their own accessible links. */
export function ResourceList<T extends RowData>({
  title,
  actions,
  filters,
  selection,
  renderCard,
  mobileView = 'compact',
  cardDensity = 'comfortable',
  status = 'ready',
  message,
  onRetry,
  ...props
}: ResourceListProps<T>) {
  const mobile = useIsMobile()
  const { common, dataTable } = useUiMessages()
  const { table, loading, loadingContent, emptyContent, summary, renderPagination, labels } = props
  if (status !== 'ready') return <DataState status={status} message={message} onRetry={onRetry} />
  const rows = table.getRowModel().rows
  return (
    <section data-slot="resource-list" aria-label={title} className="grid min-w-0 gap-2">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>
      {filters && <DataTableToolbar primaryCount={2} showActiveFilters {...filters} />}
      {selection}
      {loading && rows.length > 0 && (
        <output data-slot="list-refresh" className="text-muted-foreground text-xs">
          {common.loading}
        </output>
      )}
      {mobile && renderCard && mobileView === 'compact' ? (
        <>
          {rows.length ? (
            <ul
              data-slot="resource-cards"
              aria-busy={loading || undefined}
              className={cn(
                'grid list-none p-0',
                cardDensity === 'compact' ? 'bg-card divide-y rounded-lg border' : 'gap-2',
              )}
            >
              {rows.map((row) => (
                <li
                  key={row.id}
                  className={cn(
                    cardDensity === 'compact'
                      ? 'min-w-0 px-3 py-2.5'
                      : 'bg-card rounded-lg border p-3',
                  )}
                >
                  {renderCard(row.original, {
                    selected: row.getIsSelected(),
                    canSelect: row.getCanSelect(),
                    toggleSelected: (selected) => {
                      if (row.getCanSelect()) row.toggleSelected(selected)
                    },
                  })}
                </li>
              ))}
            </ul>
          ) : (
            <DataState
              status={loading ? 'loading' : 'empty'}
              message={loading ? loadingContent : emptyContent}
            />
          )}
          {summary}
          {renderPagination ? (
            renderPagination(table)
          ) : (
            <DataTablePagination table={table} labels={{ ...dataTable, ...labels }} />
          )}
        </>
      ) : (
        <DataTable
          stickyHeader
          aria-label={title}
          emptyContent={emptyContent ?? common.noResults}
          {...props}
        />
      )}
    </section>
  )
}
