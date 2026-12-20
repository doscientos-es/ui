import { Check, Download, History, RotateCcw } from 'lucide-react'
import type * as React from 'react'

import { Button } from '../../components/actions/button/button'
import { Badge } from '../../components/data-display/badge/badge'
import { cn } from '../../utils/cn'

export type DocumentRevisionItem = {
  id: string
  version: number
  createdAt: Date | string
  createdBy?: string | null
  changeSummary?: string | null
  status?: 'draft' | 'ready' | 'published' | 'archived' | 'failed'
  isCurrent?: boolean
}

export type DocumentRevisionTimelineProps = {
  revisions: readonly DocumentRevisionItem[]
  onDownload?: (revision: DocumentRevisionItem) => void
  onRestore?: (revision: DocumentRevisionItem) => void
  restoringId?: string | null
  locale?: string
  className?: string
}

function formatRevisionDate(value: Date | string, locale: string) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.valueOf())) return ''
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

/** Compact, provider-neutral history view for document revision drawers. */
export function DocumentRevisionTimeline({
  revisions,
  onDownload,
  onRestore,
  restoringId,
  locale = 'es-ES',
  className,
}: DocumentRevisionTimelineProps) {
  if (!revisions.length) {
    return (
      <p className={cn('text-muted-foreground px-4 py-8 text-center text-sm', className)}>
        Todavía no hay historial de versiones.
      </p>
    )
  }

  return (
    <ol aria-label="Historial de versiones" className={cn('divide-border divide-y', className)}>
      {revisions.map((revision) => {
        const current = revision.isCurrent === true
        return (
          <li key={revision.id} className="flex gap-3 px-4 py-4">
            <span
              aria-hidden="true"
              className={cn(
                'mt-1 flex size-7 shrink-0 items-center justify-center rounded-full border',
                current
                  ? 'border-primary/30 bg-primary/10 text-primary'
                  : 'border-border bg-muted text-muted-foreground',
              )}
            >
              {current ? <Check className="size-3.5" /> : <History className="size-3.5" />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">Versión {revision.version}</span>
                {current ? <Badge variant="success">Actual</Badge> : null}
                {revision.status === 'published' ? <Badge variant="info">Publicada</Badge> : null}
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                {formatRevisionDate(revision.createdAt, locale)}
                {revision.createdBy ? ` · ${revision.createdBy}` : ''}
              </p>
              {revision.changeSummary ? (
                <p className="mt-2 text-sm leading-5">{revision.changeSummary}</p>
              ) : null}
              {!current && (onDownload || onRestore) ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {onDownload ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onPress={() => onDownload(revision)}
                      aria-label={`Descargar versión ${revision.version}`}
                    >
                      <Download aria-hidden="true" />
                      Descargar
                    </Button>
                  ) : null}
                  {onRestore ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      isDisabled={restoringId === revision.id}
                      onPress={() => onRestore(revision)}
                      aria-label={`Restaurar versión ${revision.version}`}
                    >
                      <RotateCcw aria-hidden="true" />
                      {restoringId === revision.id ? 'Restaurando…' : 'Restaurar'}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export type DocumentRevisionBadgeProps = React.ComponentProps<typeof Badge> & {
  version: number
  current?: boolean
}

export function DocumentRevisionBadge({
  version,
  current = false,
  children,
  ...props
}: DocumentRevisionBadgeProps) {
  return (
    <Badge variant={current ? 'success' : 'default'} {...props}>
      {children ?? `v${version}`}
    </Badge>
  )
}
