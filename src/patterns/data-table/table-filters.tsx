import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Button } from '../../components/actions/button/button'
import { TableToolbar } from '../../components/data-display/table/table'
import { Checkbox } from '../../components/forms/checkbox/checkbox'
import { SearchField } from '../../components/forms/search-field/search-field'
import { TextField } from '../../components/forms/text-field/text-field'
import { Popover } from '../../components/overlays/popover/popover'
import { useUiLocale, useUiMessages } from '../../foundations/ui-messages/ui-messages'
import { useIsMobile } from '../../hooks/use-is-mobile'
import { FilterDisclosure, ActiveFilters, FilterChip } from '../filter-bar/filter-bar'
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
  /** Group less frequently used filters; mobile groups all when set. */
  primaryCount?: number
  showActiveFilters?: boolean
  children?: ReactNode
}

export function DataTableToolbar({
  fields,
  query,
  onChange,
  debounceMs = 250,
  primaryCount,
  showActiveFilters = false,
  children,
}: DataTableToolbarProps) {
  const { labels } = useUiLocale()
  const { common } = useUiMessages()
  const [draft, setDraft] = useState(query.search)
  // A delayed router echo must not replace a more recent keystroke.
  const [emitted, setEmitted] = useState<string>()
  const [previous, setPrevious] = useState(query.search)
  const input = useRef<HTMLInputElement>(null)
  if (previous !== query.search) {
    setPrevious(query.search)
    if (query.search !== emitted) setDraft(query.search)
    setEmitted(undefined)
  }
  const latest = useRef({ onChange, query })
  useEffect(() => {
    latest.current = { onChange, query }
  })
  useEffect(() => {
    if (draft === query.search) return
    const timer = setTimeout(() => {
      setEmitted(draft)
      latest.current.onChange({ ...latest.current.query, search: draft })
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [draft, query.search, debounceMs])
  const mobile = useIsMobile()
  const limit = primaryCount === undefined ? fields.length : mobile ? 0 : Math.max(0, primaryCount)
  const isActive = (field: TableFilter) =>
    Object.hasOwn(query.filters, field.id) &&
    hasTableFilterValue(field, query.filters[field.id] ?? [])
  const active = fields.filter(isActive)
  const controls = fields.map((field) => (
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
  ))
  return (
    <>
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
        {controls.slice(0, limit)}
        {limit < fields.length && (
          <FilterDisclosure activeCount={fields.slice(limit).filter(isActive).length}>
            {controls.slice(limit)}
          </FilterDisclosure>
        )}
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
      {showActiveFilters && active.length > 0 && (
        <ActiveFilters>
          {active.map((field) => {
            const values = query.filters[field.id] ?? []
            const content =
              field.type === 'choice'
                ? field.options
                    .filter((o) => values.includes(o.id))
                    .map((o) => o.label)
                    .join(', ')
                : field.type === 'boolean'
                  ? values[0] === 'true'
                    ? labels.yes
                    : labels.no
                  : field.type === 'text'
                    ? values[0]
                    : values.join(' – ')
            return (
              <FilterChip
                key={field.id}
                onRemove={() => {
                  const filters = { ...query.filters }
                  delete filters[field.id]
                  onChange({ ...query, filters })
                }}
              >
                {field.label + ': ' + content}
              </FilterChip>
            )
          })}
        </ActiveFilters>
      )}
    </>
  )
}

type SavedView = { name: string; params: string; presentation?: string }
export type SavedViewsProps = Pick<DataTableToolbarProps, 'fields' | 'query' | 'onChange'> & {
  storageKey: string
  /** Supply layout, visible columns and sorting only. Validate before applying stored values. */
  presentation?: { snapshot: string; restore: (snapshot: string) => void }
  persistSearch?: boolean
}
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

/** Opt in with an app/tenant/user/list key. Presentation snapshots are opt-in. */
export function DataTableSavedViews(props: SavedViewsProps) {
  return <Views key={props.storageKey} {...props} />
}
function Views({
  fields,
  query,
  onChange,
  storageKey,
  presentation,
  persistSearch = true,
}: SavedViewsProps) {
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
              onPress={() => {
                const next = readTableQuery(new URLSearchParams(v.params), fields)
                onChange(persistSearch ? next : { ...next, search: query.search })
                if (typeof v.presentation === 'string') presentation?.restore(v.presentation)
              }}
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
                params: writeTableQuery(
                  new URLSearchParams(),
                  persistSearch ? query : { ...query, search: '' },
                ).toString(),
                presentation: presentation?.snapshot,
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
