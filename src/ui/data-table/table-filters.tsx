import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Button } from '../button/button'
import { Checkbox } from '../checkbox/checkbox'
import { Popover } from '../popover/popover'
import { SearchField } from '../search-field/search-field'
import { TableToolbar } from '../table/table'
import { TextField } from '../text-field/text-field'
import { useUiLocale, useUiMessages } from '../ui-messages/ui-messages'
import {
  hasTableFilterValue,
  readTableQuery,
  writeTableQuery,
  type TableFilter,
  type TableQuery,
} from './table-query'

export type DataTableColumnFilterProps = {
  field: TableFilter
  value: readonly string[]
  onChange: (value: string[]) => void
}

export function DataTableColumnFilter({ field, value, onChange }: DataTableColumnFilterProps) {
  const { labels } = useUiLocale()
  const [first = '', second = ''] = value
  const [search, setSearch] = useState('')
  const [draftOperator, setDraftOperator] = useState('contains')
  const active = hasTableFilterValue(field, value)
  const operator = active ? second || 'contains' : draftOperator
  const title = labels.filter + ' · ' + field.label
  return (
    <Popover
      title={title}
      placement="bottom start"
      className="w-72 max-w-[calc(100vw-2rem)] p-3"
      trigger={
        <Button
          variant={active ? 'secondary' : 'outline'}
          size="sm"
          type="button"
          aria-label={title}
          aria-pressed={active}
        >
          {field.label}
          {active ? ' •' : ''}
        </Button>
      }
    >
      <div className="grid gap-2">
        {field.type === 'choice' ? (
          <>
            {field.options.length > 6 && <SearchField value={search} onChange={setSearch} />}
            <div className="grid max-h-[45dvh] overflow-auto">
              {field.options
                .filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))
                .map((o) => (
                  <Checkbox
                    className="min-h-10"
                    key={o.id}
                    isSelected={value.includes(o.id)}
                    onChange={(checked) =>
                      onChange(checked ? [...value, o.id] : value.filter((v) => v !== o.id))
                    }
                  >
                    {o.label}
                  </Checkbox>
                ))}
            </div>
          </>
        ) : field.type === 'boolean' ? (
          <select
            className="bg-background rounded-md border p-2"
            aria-label={field.label}
            value={first}
            onChange={(e) => onChange(e.target.value ? [e.target.value] : [])}
          >
            <option value="">{labels.all}</option>
            <option value="true">{labels.yes}</option>
            <option value="false">{labels.no}</option>
          </select>
        ) : field.type === 'text' ? (
          <>
            <select
              className="bg-background rounded-md border p-2"
              aria-label={labels.filter}
              value={operator}
              onChange={(e) => {
                const next = e.target.value
                setDraftOperator(next)
                if (active) onChange([first, next])
              }}
            >
              {(['contains', 'starts', 'equals'] as const).map((key) => (
                <option key={key} value={key}>
                  {labels[key]}
                </option>
              ))}
            </select>
            <TextField
              label={field.label}
              value={first}
              onChange={(v) => {
                setDraftOperator(operator)
                onChange(v.trim() ? [v, operator] : [])
              }}
            />
          </>
        ) : (
          <>
            <TextField
              label={labels.from}
              type={field.type}
              step={field.type === 'number' ? 'any' : undefined}
              value={first}
              max={second || undefined}
              onChange={(v) => onChange([v, second])}
            />
            <TextField
              label={labels.to}
              type={field.type}
              step={field.type === 'number' ? 'any' : undefined}
              value={second}
              min={first || undefined}
              onChange={(v) => onChange([first, v])}
            />
          </>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onPress={() => {
            setSearch('')
            setDraftOperator('contains')
            onChange([])
          }}
        >
          {labels.clear}
        </Button>
      </div>
    </Popover>
  )
}

export type DataTableToolbarProps = {
  fields: readonly TableFilter[]
  query: TableQuery
  onChange: (query: TableQuery) => void
  debounceMs?: number
  children?: ReactNode
}

export function DataTableToolbar({
  fields,
  query,
  onChange,
  debounceMs = 250,
  children,
}: DataTableToolbarProps) {
  const { labels } = useUiLocale()
  const { common } = useUiMessages()
  const [draft, setDraft] = useState(query.search)
  const [previous, setPrevious] = useState(query.search)
  const input = useRef<HTMLInputElement>(null)
  if (previous !== query.search) {
    setPrevious(query.search)
    setDraft(query.search)
  }
  const latest = useRef({ onChange, query })
  useEffect(() => {
    latest.current = { onChange, query }
  })
  useEffect(() => {
    if (draft === query.search) return
    const timer = setTimeout(
      () => latest.current.onChange({ ...latest.current.query, search: draft }),
      debounceMs,
    )
    return () => clearTimeout(timer)
  }, [draft, query.search, debounceMs])
  return (
    <TableToolbar
      onKeyDown={(event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          input.current?.focus()
        }
      }}
    >
      <SearchField
        inputRef={input}
        placeholder={common.search}
        value={draft}
        onChange={setDraft}
        className="min-w-0 flex-1 sm:min-w-48"
      />
      {fields.map((field) => (
        <DataTableColumnFilter
          key={field.id}
          field={field}
          value={Object.hasOwn(query.filters, field.id) ? (query.filters[field.id] ?? []) : []}
          onChange={(values) => {
            const filters = { ...query.filters }
            if (hasTableFilterValue(field, values)) filters[field.id] = values
            else delete filters[field.id]
            onChange({ ...query, filters })
          }}
        />
      ))}
      {(draft || Object.keys(query.filters).length > 0) && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onPress={() => {
            setDraft('')
            onChange({ search: '', filters: {} })
          }}
        >
          {labels.clear}
        </Button>
      )}
      {children}
    </TableToolbar>
  )
}

type SavedView = { name: string; params: string }
function readViews(key: string): SavedView[] {
  try {
    const values: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]')
    return Array.isArray(values)
      ? values.filter((v) => typeof v?.name === 'string' && typeof v.params === 'string')
      : []
  } catch {
    return []
  }
}

/** Opt in with an app/tenant/user/list key. Only filter state is persisted. */
export function DataTableSavedViews(
  props: Pick<DataTableToolbarProps, 'fields' | 'query' | 'onChange'> & { storageKey: string },
) {
  return <Views key={props.storageKey} {...props} />
}
function Views({
  fields,
  query,
  onChange,
  storageKey,
}: Pick<DataTableToolbarProps, 'fields' | 'query' | 'onChange'> & { storageKey: string }) {
  const { labels } = useUiLocale()
  const [open, setOpen] = useState(false)
  const [views, setViews] = useState<SavedView[]>([])
  const [name, setName] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => setViews(readViews(storageKey)), [storageKey])
  function save(next: SavedView[]) {
    setViews(next)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
      setFailed(false)
      setOpen(false)
    } catch {
      setFailed(true)
    }
  }
  return (
    <Popover open={open} onOpenChange={setOpen} title={labels.views} trigger={labels.views}>
      <div className="grid max-h-[60dvh] gap-2 overflow-auto p-2">
        {views.map((v) => (
          <div key={v.name} className="flex items-center justify-between">
            <Button
              variant="ghost"
              type="button"
              onPress={() => onChange(readTableQuery(new URLSearchParams(v.params), fields))}
            >
              {v.name}
            </Button>
            <Button
              type="button"
              variant="ghost"
              aria-label={labels.remove + ' ' + v.name}
              onPress={() => save(views.filter((item) => item !== v))}
            >
              {labels.remove}
            </Button>
          </div>
        ))}
        <TextField label={labels.views} value={name} onChange={setName} maxLength={60} />
        <Button
          type="button"
          isDisabled={!name.trim() || views.some((v) => v.name === name.trim())}
          onPress={() => {
            save([
              ...views,
              {
                name: name.trim(),
                params: writeTableQuery(new URLSearchParams(), query).toString(),
              },
            ])
            setName('')
          }}
        >
          {labels.save}
        </Button>
        {failed && <p role="alert">{labels.error}</p>}
      </div>
    </Popover>
  )
}
