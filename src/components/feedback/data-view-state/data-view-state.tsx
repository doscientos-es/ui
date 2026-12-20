import type * as React from 'react'

import { useUiLocale, useUiMessages } from '../../../foundations/ui-messages/ui-messages'
import { cn } from '../../../utils/cn'
import { Button } from '../../actions/button/button'

/** Composable empty, loading, or recoverable state for a data view. */
export function DataViewState({ className, ...props }: React.ComponentProps<'section'>) {
  return (
    <section
      data-slot="data-view-state"
      className={cn(
        'flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border p-6 text-center',
        className,
      )}
      {...props}
    />
  )
}
export function DataViewStateTitle({ children, className, ...props }: React.ComponentProps<'h2'>) {
  return (
    <h2 data-slot="data-view-state-title" className={cn('font-semibold', className)} {...props}>
      {children}
    </h2>
  )
}
export function DataViewStateDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="data-view-state-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}
export function DataViewStateActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="data-view-state-actions"
      className={cn('flex items-center gap-2', className)}
      {...props}
    />
  )
}

export function DataState({
  status,
  children,
  message,
  onRetry,
}: {
  status: 'loading' | 'empty' | 'error' | 'denied' | 'ready'
  children?: React.ReactNode
  message?: React.ReactNode
  onRetry?: () => void
}) {
  const { common } = useUiMessages()
  const { labels } = useUiLocale()
  if (status === 'ready') return <>{children}</>
  const copy = {
    loading: common.loading,
    empty: common.noResults,
    error: labels.error,
    denied: labels.denied,
  }
  return (
    <DataViewState aria-busy={status === 'loading'}>
      <div role={status === 'error' ? 'alert' : 'status'}>
        <DataViewStateTitle>{message ?? copy[status]}</DataViewStateTitle>
      </div>
      {status === 'error' && onRetry && (
        <Button type="button" onPress={onRetry}>
          {labels.retry}
        </Button>
      )}
    </DataViewState>
  )
}
export { SyncIndicator } from './sync-indicator'
