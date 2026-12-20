'use client'

import { Bot, ChevronDown, CircleHelp, Settings2 } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { useUiLocale, useUiMessages } from '../../../foundations/ui-messages/ui-messages'
import { cn } from '../../../utils/cn'
import { Button } from '../../actions/button/button'
import { DataState } from '../../feedback/data-view-state/data-view-state'
import { Avatar, AvatarFallback, AvatarImage } from '../avatar/avatar'
import { Badge } from '../badge/badge'
import {
  FieldChanges,
  type FieldChangesProps,
  type FieldChangeItem,
} from '../field-changes/field-changes'

const copy = {
  es: {
    timeline: 'Historial de actividad',
    empty: 'Todavía no hay actividad.',
    unknown: 'Autor desconocido',
    delegated: 'En nombre de',
    success: 'Completada',
    failure: 'Fallida',
    denied: 'Denegada',
    changes: 'Ver cambios',
    hideChanges: 'Ocultar cambios',
    loadMore: 'Cargar más',
    invalidDate: 'Fecha no disponible',
    detail: 'Detalles',
    hideDetail: 'Ocultar detalles',
  },
  ca: {
    timeline: 'Historial d’activitat',
    empty: 'Encara no hi ha activitat.',
    unknown: 'Autor desconegut',
    delegated: 'En nom de',
    success: 'Completada',
    failure: 'Fallida',
    denied: 'Denegada',
    changes: 'Mostra els canvis',
    hideChanges: 'Amaga els canvis',
    loadMore: 'Carrega’n més',
    invalidDate: 'Data no disponible',
    detail: 'Detalls',
    hideDetail: 'Amaga els detalls',
  },
  en: {
    timeline: 'Activity history',
    empty: 'No activity yet.',
    unknown: 'Unknown actor',
    delegated: 'On behalf of',
    success: 'Completed',
    failure: 'Failed',
    denied: 'Denied',
    changes: 'Show changes',
    hideChanges: 'Hide changes',
    loadMore: 'Load more',
    invalidDate: 'Date unavailable',
    detail: 'Details',
    hideDetail: 'Hide details',
  },
}
export type ActivityTimelineLabels = typeof copy.es
export type ActivityOutcome = 'success' | 'failure' | 'denied'
export type ActivityActorInfo = {
  name: string
  kind?: 'user' | 'service' | 'automation' | 'ai' | 'mcp' | 'unknown'
  avatarUrl?: string
}
export type ActivityTimelineItem = {
  id: string
  /** Domain-owned, localized action title. */
  title: string
  occurredAt: string | Date
  actor?: ActivityActorInfo | null
  /** Verified human principal, already resolved by the application. */
  onBehalfOf?: string
  entity?: string
  location?: string
  source?: string
  outcome?: ActivityOutcome
  changes?: readonly FieldChangeItem[]
  /** Optional, already-authorized summary or metadata. */
  details?: ReactNode
  /** Optional link or explicit action, owned by the application. */
  action?: ReactNode
}

export function ActivityOutcomeBadge({
  outcome,
  labels,
}: {
  outcome: ActivityOutcome
  labels?: Partial<ActivityTimelineLabels>
}) {
  const { locale } = useUiLocale()
  const t = { ...copy[locale], ...labels }
  return (
    <Badge
      variant={outcome === 'success' ? 'success' : outcome === 'failure' ? 'danger' : 'warning'}
    >
      {t[outcome]}
    </Badge>
  )
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toLocaleUpperCase()
}

/** Reusable actor cell for a timeline or table; the source of names/avatars is the application. */
export function ActivityActor({
  actor,
  onBehalfOf,
  labels,
}: {
  actor?: ActivityActorInfo | null
  onBehalfOf?: string
  labels?: Partial<ActivityTimelineLabels>
}) {
  const { locale } = useUiLocale()
  const t = { ...copy[locale], ...labels }
  const name = actor?.name.trim() || t.unknown
  const kind = actor?.kind ?? (actor ? 'user' : 'unknown')
  return (
    <div data-slot="activity-actor" className="flex min-w-0 items-start gap-2.5">
      <Avatar size="default" aria-hidden="true">
        {kind === 'user' && actor?.avatarUrl ? <AvatarImage src={actor.avatarUrl} alt="" /> : null}
        <AvatarFallback>
          {kind === 'unknown' ? (
            <CircleHelp className="size-4" aria-hidden="true" />
          ) : kind === 'ai' || kind === 'mcp' ? (
            <Bot className="size-4" aria-hidden="true" />
          ) : kind === 'service' || kind === 'automation' ? (
            <Settings2 className="size-4" aria-hidden="true" />
          ) : (
            initials(name)
          )}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium wrap-anywhere">{name}</p>
        {onBehalfOf ? (
          <p className="text-muted-foreground text-xs wrap-anywhere">
            {t.delegated} <span className="text-foreground">{onBehalfOf}</span>
          </p>
        ) : null}
      </div>
    </div>
  )
}

export type ActivityTimelineProps = {
  events: readonly ActivityTimelineItem[]
  /** Non-ready states intentionally hide stale events instead of rendering them. */
  status?: 'ready' | 'loading' | 'empty' | 'error' | 'denied'
  stateMessage?: ReactNode
  onRetry?: () => void
  /** Explicit business timezone, default UTC for consistent server/client rendering. */
  timeZone?: string
  groupByDay?: boolean
  density?: 'compact' | 'comfortable'
  labels?: Partial<ActivityTimelineLabels>
  fieldChangesProps?: Pick<FieldChangesProps, 'formatValue' | 'labels'>
  onLoadMore?: () => void
  isLoadingMore?: boolean
  loadMoreError?: ReactNode
  className?: string
}

function formatters(region: string, timeZone: string) {
  const make = (zone: string) => ({
    day: new Intl.DateTimeFormat(region, { dateStyle: 'medium', timeZone: zone }),
    time: new Intl.DateTimeFormat(region, { timeStyle: 'short', timeZone: zone }),
    full: new Intl.DateTimeFormat(region, { dateStyle: 'full', timeStyle: 'long', timeZone: zone }),
  })
  try {
    return make(timeZone)
  } catch {
    return make('UTC')
  }
}

function TimelineEntry({
  event,
  t,
  date,
  format,
  groupByDay,
  density,
  fieldChangesProps,
}: {
  event: ActivityTimelineItem
  t: ActivityTimelineLabels
  date: Date
  format: ReturnType<typeof formatters>
  groupByDay: boolean
  density: NonNullable<ActivityTimelineProps['density']>
  fieldChangesProps?: ActivityTimelineProps['fieldChangesProps']
}) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()
  const validDate = !Number.isNaN(date.getTime())
  const changes = event.changes ?? []
  const hasDetails = changes.length > 0 || (event.details !== null && event.details !== undefined)
  const meta = [event.entity, event.location, event.source].filter(Boolean)
  const showLabel = changes.length > 0 ? t.changes : t.detail
  const hideLabel = changes.length > 0 ? t.hideChanges : t.hideDetail
  return (
    <li
      data-slot="activity-timeline-item"
      className={cn('min-w-0', density === 'compact' ? 'py-3' : 'py-4')}
    >
      <div className="grid min-w-0 gap-2 @lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] @lg:items-start @lg:gap-4">
        <ActivityActor actor={event.actor} onBehalfOf={event.onBehalfOf} labels={t} />
        <div className="min-w-0 @lg:col-start-2">
          <p className="text-sm font-semibold wrap-anywhere">{event.title}</p>
          {meta.length ? (
            <p className="text-muted-foreground mt-1 text-xs wrap-anywhere">{meta.join(' · ')}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 @lg:col-start-3 @lg:justify-end">
          {event.outcome ? <ActivityOutcomeBadge outcome={event.outcome} labels={t} /> : null}
          {validDate ? (
            <time
              className="text-muted-foreground shrink-0 text-xs tabular-nums"
              dateTime={date.toISOString()}
              title={format.full.format(date)}
            >
              {groupByDay
                ? format.time.format(date)
                : `${format.day.format(date)} · ${format.time.format(date)}`}
            </time>
          ) : (
            <span className="text-muted-foreground text-xs">{t.invalidDate}</span>
          )}
        </div>
        {hasDetails || (event.action !== null && event.action !== undefined) ? (
          <div className="min-w-0 @lg:col-span-2 @lg:col-start-2">
            <div className="flex flex-wrap items-center gap-2">
              {hasDetails ? (
                <Button
                  size="sm"
                  variant="ghost"
                  aria-expanded={expanded}
                  aria-controls={detailsId}
                  onPress={() => setExpanded(!expanded)}
                  aria-label={`${expanded ? hideLabel : showLabel}: ${event.title}`}
                >
                  {expanded ? hideLabel : showLabel}
                  {changes.length ? ` (${changes.length})` : ''}
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      'size-4 motion-safe:transition-transform',
                      expanded && 'rotate-180',
                    )}
                  />
                </Button>
              ) : null}
              {event.action}
            </div>
            {hasDetails ? (
              <div id={detailsId} hidden={!expanded} className="mt-2 min-w-0 space-y-2">
                {expanded ? (
                  <>
                    {changes.length ? (
                      <FieldChanges changes={changes} {...fieldChangesProps} />
                    ) : null}
                    {event.details !== null && event.details !== undefined ? (
                      <div className="text-muted-foreground text-sm wrap-anywhere">
                        {event.details}
                      </div>
                    ) : null}
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}

/** Responsive, chronological presentation only. Preserves caller order; permissions, filtering and pagination live outside UI. */
export function ActivityTimeline({
  events,
  status = 'ready',
  stateMessage,
  onRetry,
  timeZone = 'UTC',
  groupByDay = true,
  density = 'compact',
  labels,
  fieldChangesProps,
  onLoadMore,
  isLoadingMore = false,
  loadMoreError,
  className,
}: ActivityTimelineProps) {
  const { locale, region } = useUiLocale()
  const { common } = useUiMessages()
  const t = { ...copy[locale], ...labels }
  const format = formatters(region, timeZone)
  const viewState = status === 'ready' && !events.length ? 'empty' : status
  if (viewState !== 'ready')
    return (
      <div data-slot="activity-timeline" className={className}>
        <DataState
          status={viewState}
          message={stateMessage ?? (viewState === 'empty' ? t.empty : undefined)}
          onRetry={onRetry}
        />
      </div>
    )

  // Group adjacent items only; never silently reorder a page or collapse different cursor sequences.
  const groups: {
    key: string
    label: string
    entries: { event: ActivityTimelineItem; date: Date }[]
  }[] = []
  for (const event of events) {
    const date = event.occurredAt instanceof Date ? event.occurredAt : new Date(event.occurredAt)
    const label = groupByDay
      ? Number.isNaN(date.getTime())
        ? t.invalidDate
        : format.day.format(date)
      : ''
    const last = groups.at(-1)
    if (last && last.label === label) last.entries.push({ event, date })
    else groups.push({ key: event.id, label, entries: [{ event, date }] })
  }
  return (
    <div data-slot="activity-timeline" className={cn('@container min-w-0 space-y-3', className)}>
      {groups.map((group) => (
        <div key={group.key} className="min-w-0">
          {groupByDay ? (
            <p className="bg-muted/50 text-muted-foreground rounded-md px-2.5 py-1.5 text-xs font-medium">
              {group.label}
            </p>
          ) : null}
          <ol
            aria-label={group.label ? `${t.timeline}: ${group.label}` : t.timeline}
            className="divide-border divide-y px-1"
          >
            {group.entries.map(({ event, date }) => (
              <TimelineEntry
                key={event.id}
                event={event}
                date={date}
                t={t}
                format={format}
                groupByDay={groupByDay}
                density={density}
                fieldChangesProps={fieldChangesProps}
              />
            ))}
          </ol>
        </div>
      ))}
      {loadMoreError ? (
        <p role="alert" className="text-destructive text-sm">
          {loadMoreError}
        </p>
      ) : null}
      {onLoadMore ? (
        <div className="flex justify-center border-t pt-3">
          <Button
            variant="outline"
            onPress={onLoadMore}
            isPending={isLoadingMore}
            pendingLabel={common.loading}
          >
            {t.loadMore}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
