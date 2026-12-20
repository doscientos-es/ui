import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'
import { useUiLocale } from '../ui-messages/ui-messages'

export type FieldChangeValue = string | number | boolean | null
export type FieldChangeItem = {
  id: string
  label: string
} & (
  | { before?: FieldChangeValue; after?: FieldChangeValue; changed?: never }
  | { changed: true; before?: never; after?: never }
)

const copy = {
  es: {
    before: 'Antes',
    after: 'Después',
    changed: 'Campo modificado',
    absent: 'No existía',
    null: 'Sin valor',
    empty: 'Texto vacío',
    title: 'Cambios de campos',
  },
  ca: {
    before: 'Abans',
    after: 'Després',
    changed: 'Camp modificat',
    absent: 'No existia',
    null: 'Sense valor',
    empty: 'Text buit',
    title: 'Canvis de camps',
  },
  en: {
    before: 'Before',
    after: 'After',
    changed: 'Field changed',
    absent: 'Not present',
    null: 'No value',
    empty: 'Empty text',
    title: 'Field changes',
  },
}
export type FieldChangeLabels = typeof copy.es
export type FieldChangesProps = {
  changes: readonly FieldChangeItem[]
  /** Formats a present, non-empty value. Keep decimal strings exact; never coerce them to number. */
  formatValue?: (
    value: Exclude<FieldChangeValue, null>,
    field: FieldChangeItem,
    side: 'before' | 'after',
  ) => ReactNode
  labels?: Partial<FieldChangeLabels>
  className?: string
}

/** Renders only values provided by the caller. A changed-only field never renders secret values. */
export function FieldChanges({ changes, formatValue, labels, className }: FieldChangesProps) {
  const { locale, labels: operations } = useUiLocale()
  const t = { ...copy[locale], ...labels }
  if (!changes.length) return null

  function value(field: FieldChangeItem, side: 'before' | 'after') {
    const raw = field[side]
    if (raw === undefined) return <span className="text-muted-foreground italic">{t.absent}</span>
    if (raw === null) return <span className="text-muted-foreground italic">{t.null}</span>
    if (raw === '') return <span className="text-muted-foreground italic">{t.empty}</span>
    if (formatValue) return formatValue(raw, field, side)
    return typeof raw === 'boolean' ? (raw ? operations.yes : operations.no) : String(raw)
  }

  return (
    <dl
      data-slot="field-changes"
      aria-label={t.title}
      className={cn('@container divide-border divide-y rounded-lg border', className)}
    >
      {changes.map((field) => (
        <div
          key={field.id}
          className="min-w-0 px-3 py-2.5 @md:grid @md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @md:gap-3"
        >
          <dt className="text-sm font-medium wrap-anywhere">{field.label}</dt>
          {field.changed === true ? (
            <dd className="text-muted-foreground mt-1 text-sm @md:mt-0">{t.changed}</dd>
          ) : (
            <dd className="mt-1.5 grid min-w-0 gap-2 @xs:grid-cols-2 @md:mt-0">
              <div className="bg-muted/50 min-w-0 rounded-md px-2.5 py-1.5">
                <span className="text-muted-foreground block text-xs">{t.before}</span>
                <span
                  data-slot="field-change-before"
                  className="block text-sm wrap-anywhere whitespace-pre-wrap tabular-nums"
                >
                  {value(field, 'before')}
                </span>
              </div>
              <div className="bg-success/10 min-w-0 rounded-md px-2.5 py-1.5">
                <span className="text-muted-foreground block text-xs">{t.after}</span>
                <span
                  data-slot="field-change-after"
                  className="block text-sm font-medium wrap-anywhere whitespace-pre-wrap tabular-nums"
                >
                  {value(field, 'after')}
                </span>
              </div>
            </dd>
          )}
        </div>
      ))}
    </dl>
  )
}
