import { useEffect, useRef, useState } from 'react'

import { Button } from '../../components/actions/button/button'
import {
  AutocompleteCombobox,
  type AutocompleteComboboxProps,
} from '../../components/forms/combobox/combobox'
import { useUiLocale, useUiMessages } from '../../foundations/ui-messages/ui-messages'

export type EntityPickerProps<T extends object> = Omit<
  AutocompleteComboboxProps<T>,
  | 'items'
  | 'filterMode'
  | 'suggestion'
  | 'inputValue'
  | 'defaultInputValue'
  | 'defaultValue'
  | 'value'
  | 'onChange'
> & {
  selected: T | null
  onChange: (entity: T | null) => void
  search: (term: string, signal: AbortSignal) => Promise<readonly T[]>
  debounceMs?: number
  minLength?: number
  /** Change this ID when switching tenants or data sources. */
  scopeKey: string
}

/** Cancels outdated lookups and never merges results from different scopes. */
export function EntityPicker<T extends object>(props: EntityPickerProps<T>) {
  return <Lookup key={props.scopeKey} {...props} />
}

function Lookup<T extends object>({
  selected,
  onChange,
  search,
  scopeKey,
  debounceMs = 250,
  minLength = 1,
  onInputChange,
  getItemKey,
  getItemLabel,
  emptyState,
  ...props
}: EntityPickerProps<T>) {
  const { common } = useUiMessages()
  const { labels } = useUiLocale()
  const selectedLabel = selected ? getItemLabel(selected) : ''
  const selectedKey = selected ? getItemKey(selected) : null
  const [draft, setDraft] = useState(selectedLabel)
  const [last, setLast] = useState({ key: selectedKey, label: selectedLabel })
  if (last.key !== selectedKey || last.label !== selectedLabel) {
    setLast({ key: selectedKey, label: selectedLabel })
    setDraft(selectedLabel)
  }
  const [attempt, retry] = useState(0)
  const [result, setResult] = useState<{
    term: string
    attempt: number
    items: readonly T[]
    failed: boolean
  }>()
  const lookup = useRef(search)
  useEffect(() => {
    lookup.current = search
  }, [search])
  const term = draft.trim()
  const enabled =
    !props.isDisabled &&
    !props.isReadOnly &&
    term.length >= minLength &&
    (!selected || draft !== selectedLabel)
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    async function run() {
      try {
        const items = await lookup.current(term, controller.signal)
        if (!controller.signal.aborted) setResult({ term, attempt, items, failed: false })
      } catch {
        if (!controller.signal.aborted) setResult({ term, attempt, items: [], failed: true })
      }
    }
    const timer = setTimeout(() => void run(), debounceMs)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [term, enabled, attempt, debounceMs])
  const current =
    enabled && result?.term === term && result.attempt === attempt ? result : undefined
  const idleItems = selected ? [selected] : []
  const loading = enabled && !current
  return (
    <div data-slot="entity-picker" data-scope-active={Boolean(scopeKey)}>
      <AutocompleteCombobox
        {...props}
        filterMode="external"
        allowsEmptyCollection={!current?.failed}
        getItemKey={getItemKey}
        getItemLabel={getItemLabel}
        items={enabled ? (current?.items ?? []) : idleItems}
        inputValue={draft}
        value={selectedKey}
        onInputChange={(value) => {
          if (value.trim() !== term) setResult(undefined)
          setDraft(value)
          onInputChange?.(value)
        }}
        onChange={(key, item) => {
          if (item) {
            setDraft(getItemLabel(item))
            onChange(item)
          } else if (key === null && draft === '') onChange(null)
        }}
        emptyState={loading ? common.loading : current?.failed ? labels.error : emptyState}
      />
      {loading && <output className="sr-only">{common.loading}</output>}
      {current?.failed && (
        <div role="alert">
          {labels.error}
          <Button type="button" size="sm" variant="ghost" onPress={() => retry((n) => n + 1)}>
            {labels.retry}
          </Button>
        </div>
      )}
    </div>
  )
}
