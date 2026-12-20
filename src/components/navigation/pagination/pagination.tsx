import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as React from 'react'

import { useUiMessages } from '../../../foundations/ui-messages/ui-messages'
import { cn } from '../../../utils/cn'
import { Button } from '../../actions/button/button'

export type PaginationProps = {
  /** Currently selected page, starting at one. */
  page: number
  /** Total number of pages available. */
  pageCount: number
  /** Called with the page selected by the user. */
  onPageChange: (page: number) => void
  /** Accessible name for the page navigation landmark. */
  ariaLabel?: string
  /** Optional description of the slice of results currently visible. */
  summary?: React.ReactNode
  /** Number of neighbouring pages shown around the current page (normalized to 0–10). */
  siblingCount?: number
  className?: string
}

function visiblePages(page: number, pageCount: number, siblingCount: number) {
  const siblings = Number.isFinite(siblingCount)
    ? Math.min(10, Math.max(0, Math.floor(siblingCount)))
    : 1
  return [
    ...new Set([
      1,
      ...Array.from({ length: siblings * 2 + 1 }, (_, index) => page - siblings + index),
      pageCount,
    ]),
  ]
    .filter((item) => item >= 1 && item <= pageCount)
    .sort((left, right) => left - right)
}

function normalizedPageCount(pageCount: number) {
  return Number.isFinite(pageCount)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(pageCount)))
    : 0
}

function normalizedPage(page: number, pageCount: number) {
  if (!Number.isFinite(page)) return 1
  return Math.min(Math.max(1, Math.floor(page)), pageCount)
}

/** Navigation control for a known number of result pages. */
export function Pagination({
  page,
  pageCount,
  onPageChange,
  ariaLabel,
  summary,
  siblingCount = 1,
  className,
}: PaginationProps) {
  const { dataTable } = useUiMessages()
  const totalPages = normalizedPageCount(pageCount)
  if (totalPages <= 1) return null
  const currentPage = normalizedPage(page, totalPages)
  const pages = visiblePages(currentPage, totalPages, siblingCount)

  return (
    <nav
      data-slot="pagination"
      aria-label={ariaLabel ?? dataTable.pagination}
      className={cn('flex flex-wrap items-center justify-between gap-4', className)}
    >
      <p className="text-muted-foreground text-sm">
        {summary ?? dataTable.page(currentPage, totalPages)}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          aria-label={dataTable.previousPage ?? dataTable.previous}
          isDisabled={currentPage <= 1}
          onPress={() => onPageChange(currentPage - 1)}
          size="icon"
          variant="ghost"
        >
          <ChevronLeft />
        </Button>
        {pages.map((item, index) => {
          const previousPage = pages[index - 1]
          return (
            <React.Fragment key={item}>
              {previousPage !== undefined && item > previousPage + 1 ? (
                <span aria-hidden="true" className="text-muted-foreground px-1">
                  …
                </span>
              ) : null}
              <Button
                aria-current={item === currentPage ? 'page' : undefined}
                aria-label={dataTable.page(item, null)}
                onPress={() => onPageChange(item)}
                size="icon"
                variant={item === currentPage ? 'secondary' : 'ghost'}
              >
                {item}
              </Button>
            </React.Fragment>
          )
        })}
        <Button
          aria-label={dataTable.nextPage ?? dataTable.next}
          isDisabled={currentPage >= totalPages}
          onPress={() => onPageChange(currentPage + 1)}
          size="icon"
          variant="ghost"
        >
          <ChevronRight />
        </Button>
      </div>
    </nav>
  )
}
