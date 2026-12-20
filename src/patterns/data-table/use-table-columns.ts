import { useEffect, useState } from 'react'

export type TableColumnOption<Id extends string> = {
  id: Id
  label: string
  initiallyHidden?: boolean
  required?: boolean
}

export type TableColumns<Id extends string> = {
  options: readonly TableColumnOption<Id>[]
  visible: readonly Id[]
  onChange: (visible: readonly Id[]) => void
  allowEmpty?: boolean
  onReset?: () => void
}

function parseOverrides(raw: string | null): Record<string, boolean> {
  if (!raw) return {}
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === 'boolean'))
  } catch {
    return {}
  }
}

/** Scope storageKey by app, workspace, user and view. Omit it for memory-only preferences. */
export function useTableColumns<Id extends string>(
  options: readonly TableColumnOption<Id>[],
  storageKey?: string,
  { allowEmpty = false } = {},
) {
  const [stored, setStored] = useState({ key: storageKey, raw: null as string | null })

  useEffect(() => {
    let raw = null
    try {
      if (storageKey) raw = window.localStorage.getItem(storageKey)
    } catch {
      // Storage can be blocked by browser policy.
    }
    setStored({ key: storageKey, raw })
  }, [storageKey])

  const overrides = parseOverrides(stored.key === storageKey ? stored.raw : null)
  const visible = options
    .filter(({ id, required, initiallyHidden }) => {
      if (required) return true
      return Object.hasOwn(overrides, id) ? overrides[id] : !initiallyHidden
    })
    .map(({ id }) => id)
  if (!allowEmpty && !visible.length && options[0]) visible.push(options[0].id)

  function save(raw: string | null) {
    setStored({ key: storageKey, raw })
    if (!storageKey) return
    try {
      if (raw === null) window.localStorage.removeItem(storageKey)
      else window.localStorage.setItem(storageKey, raw)
    } catch {
      // The current selection still works in memory.
    }
  }

  const selected = new Set(visible)
  return {
    options,
    visible,
    allowEmpty,
    columnVisibility: Object.fromEntries(options.map(({ id }) => [id, selected.has(id)])),
    onChange(next: readonly Id[]) {
      const ids = new Set(next)
      if (!allowEmpty && !options.some(({ id, required }) => required || ids.has(id))) return
      const changes = options
        .filter((item) => !item.required && ids.has(item.id) !== !item.initiallyHidden)
        .map(({ id }) => [id, ids.has(id)])
      save(changes.length ? JSON.stringify(Object.fromEntries(changes)) : null)
    },
    onReset: () => save(null),
  }
}
