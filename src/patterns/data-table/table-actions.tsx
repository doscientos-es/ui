import { useState, type ReactNode } from 'react'

import { Button } from '../../components/actions/button/button'
import { ConfirmDialog } from '../../components/overlays/confirm-dialog/confirm-dialog'
import { Popover } from '../../components/overlays/popover/popover'
import { useUiLocale } from '../../foundations/ui-messages/ui-messages'
import { useAsyncAction } from '../../hooks/use-async-action'
import { SelectionToolbar } from '../selection-toolbar/selection-toolbar'

export type ExportScope = 'page' | 'filtered' | 'all' | 'selected'
export type ExportFormat = 'csv' | 'xlsx' | 'pdf'
export type ExportRequest = { format: ExportFormat; scope: ExportScope }
export type ExportMenuProps = {
  formats: readonly ExportFormat[]
  scopes: readonly ExportScope[]
  onExport: (request: ExportRequest) => Promise<void>
}

export function ExportMenu({ formats, scopes, onExport }: ExportMenuProps) {
  const { labels } = useUiLocale()
  const [scope, setScope] = useState<ExportScope>()
  const [open, setOpen] = useState(false)
  const task = useAsyncAction(async (request: ExportRequest) => {
    await onExport(request)
    setOpen(false)
  })
  const active = scope && scopes.includes(scope) ? scope : scopes[0]
  if (!active || !formats.length) return null
  return (
    <Popover
      title={labels.export}
      open={open}
      onOpenChange={(next) => {
        if (!task.isPending) {
          task.reset()
          setOpen(next)
          setScope(undefined)
        }
      }}
      trigger={
        <Button type="button" size="sm" variant="outline">
          {labels.export}
        </Button>
      }
    >
      <div className="grid gap-2 p-2" aria-busy={task.isPending}>
        <select
          className="bg-background rounded-md border p-2"
          aria-label={labels.export}
          value={active}
          disabled={task.isPending}
          onChange={(e) => setScope(e.target.value as ExportScope)}
        >
          {scopes.map((s) => (
            <option key={s} value={s}>
              {labels[s]}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-1">
          {formats.map((format) => (
            <Button
              key={format}
              type="button"
              variant="outline"
              size="sm"
              isDisabled={task.isPending}
              onPress={() => void task.run({ scope: active, format })}
            >
              {format.toUpperCase()}
            </Button>
          ))}
        </div>
        {task.error && <p role="alert">{labels.error}</p>}
      </div>
    </Popover>
  )
}

/** A server selection is bound to the exact filter scope, never just a count. */
export type BulkSelection =
  | { kind: 'ids'; ids: readonly string[] }
  | { kind: 'query'; queryKey: string; total: number; excludedIds: readonly string[] }
export type BulkAction = {
  id: string
  label: string
  destructive?: boolean
  confirmation?: ReactNode
  run: (selection: BulkSelection) => Promise<void>
}
export type BulkActionsProps = {
  selection: BulkSelection
  onChange: (selection: BulkSelection) => void
  actions: readonly BulkAction[]
  results?: { queryKey: string; total: number }
}

export function BulkActions({ selection, onChange, actions, results }: BulkActionsProps) {
  const { labels } = useUiLocale()
  const [pending, setPending] = useState<{ action: BulkAction; selection: BulkSelection }>()
  const count =
    selection.kind === 'ids'
      ? new Set(selection.ids).size
      : selection.total - new Set(selection.excludedIds).size
  const task = useAsyncAction(async (action: BulkAction, snapshot: BulkSelection) => {
    await action.run(snapshot)
    setPending(undefined)
    onChange({ kind: 'ids', ids: [] })
  })
  if (count <= 0 || !actions.length) return null
  if (selection.kind === 'query' && selection.queryKey !== results?.queryKey) return null
  const confirm =
    pending && pending.selection === selection && actions.includes(pending.action)
      ? pending.action
      : undefined
  return (
    <SelectionToolbar count={count}>
      <div className="flex flex-wrap gap-2">
        {results && selection.kind === 'ids' && results.total > count && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            isDisabled={task.isPending}
            onPress={() => onChange({ kind: 'query', ...results, excludedIds: [] })}
          >
            {labels.selectAll} ({results.total})
          </Button>
        )}
        {actions.map((action) => (
          <Button
            type="button"
            size="sm"
            key={action.id}
            isDisabled={task.isPending}
            onPress={() => {
              task.reset()
              if (action.destructive || action.confirmation) setPending({ action, selection })
              else void task.run(action, selection)
            }}
          >
            {action.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          isDisabled={task.isPending}
          onPress={() => onChange({ kind: 'ids', ids: [] })}
        >
          {labels.clear}
        </Button>
        {task.error && !confirm && <span role="alert">{labels.error}</span>}
        {confirm && (
          <ConfirmDialog
            open
            title={confirm.label + ' (' + count + ')'}
            description={
              <>
                {confirm.confirmation}
                {task.error && <span role="alert">{labels.error}</span>}
              </>
            }
            destructive={confirm.destructive}
            isPending={task.isPending}
            onOpenChange={(open) => {
              if (!open) {
                setPending(undefined)
                task.reset()
              }
            }}
            onConfirm={() => void task.run(confirm, selection)}
          />
        )}
      </div>
    </SelectionToolbar>
  )
}
