import { useEffect, useMemo, useState } from 'react'

import { tableColumnOrder, type TableLayout } from './column-layout'

export type TablePreferences = TableLayout & { pageSize: number }
export type PreferenceStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const defaults: TablePreferences = { density: 'comfortable', order: [], widths: {}, pageSize: 25 }

export function resolveTablePreferences(
  ids: readonly string[],
  raw: unknown,
  initial: Partial<TablePreferences> = {},
): TablePreferences {
  const base = { ...defaults, ...initial }
  const obj: Record<string, unknown> =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? Object.fromEntries(Object.entries(raw))
      : {}
  const valid = (value: unknown): value is string =>
    typeof value === 'string' && ids.includes(value)
  const pin = (side: 'left' | 'right') => {
    const value = Object.hasOwn(obj, side) ? obj[side] : base[side]
    return valid(value) ? value : undefined
  }
  const widths = obj.widths && typeof obj.widths === 'object' ? obj.widths : base.widths
  const left = pin('left'),
    right = pin('right')
  return {
    left,
    right: right === left ? undefined : right,
    order: Array.from(new Set((Array.isArray(obj.order) ? obj.order : base.order).filter(valid))),
    widths: Object.fromEntries(
      Object.entries(widths).filter(
        ([key, v]) =>
          valid(key) && typeof v === 'number' && Number.isFinite(v) && v >= 80 && v <= 640,
      ),
    ),
    density:
      obj.density === 'compact' || obj.density === 'comfortable' ? obj.density : base.density,
    pageSize:
      typeof obj.pageSize === 'number' &&
      Number.isInteger(obj.pageSize) &&
      obj.pageSize > 0 &&
      obj.pageSize <= 1000
        ? obj.pageSize
        : base.pageSize,
  }
}

/** Keys must include tenant, viewer and view. No storage is used unless a key is given. */
export function useTablePreferences(
  ids: readonly string[],
  {
    storageKey,
    storage,
    initial,
  }: { storageKey?: string; storage?: PreferenceStorage; initial?: Partial<TablePreferences> } = {},
) {
  const [state, setState] = useState<{
    key?: string
    storage?: PreferenceStorage
    value: unknown
    failed: boolean
  }>({ value: null, failed: false })
  useEffect(() => {
    let value: unknown = null
    let failed = false
    try {
      if (storageKey)
        value = JSON.parse((storage ?? window.localStorage).getItem(storageKey) ?? 'null')
    } catch {
      failed = true
    }
    setState({ key: storageKey, storage, value, failed })
  }, [storageKey, storage])
  const current = state.key === storageKey && state.storage === storage ? state : undefined
  const layout = useMemo(
    () => resolveTablePreferences(ids, current?.value, initial),
    [ids, current, initial],
  )
  const columnOrder = useMemo(() => tableColumnOrder(ids, layout), [ids, layout])
  function save(next: TablePreferences | null) {
    let failed = false
    try {
      if (storageKey) {
        const store = storage ?? window.localStorage
        if (next)
          store.setItem(
            storageKey,
            JSON.stringify({ ...next, left: next.left ?? null, right: next.right ?? null }),
          )
        else store.removeItem(storageKey)
      }
    } catch {
      failed = true
    }
    setState({ key: storageKey, storage, value: next, failed })
  }
  return {
    layout,
    columnOrder,
    storageFailed: Boolean(current?.failed),
    onChange: (next: TableLayout) =>
      save(
        resolveTablePreferences(
          ids,
          { ...layout, ...next, left: next.left ?? null, right: next.right ?? null },
          initial,
        ),
      ),
    setPageSize: (pageSize: number) => {
      if (Number.isInteger(pageSize) && pageSize > 0 && pageSize <= 1000)
        save({ ...layout, pageSize })
    },
    reset: () => save(null),
  }
}
