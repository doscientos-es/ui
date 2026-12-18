import type { CSSProperties } from 'react'
export type TableLayout = {
  order: string[]
  widths: Record<string, number>
  left?: string
  right?: string
  density: 'comfortable' | 'compact'
}

export function tableColumnOrder(ids: readonly string[], layout: TableLayout) {
  const order = Array.from(new Set([...layout.order, ...ids])).filter((id) => ids.includes(id))
  return order.sort((a, b) => rank(a) - rank(b))
  function rank(id: string) {
    return id === layout.left ? -1 : id === layout.right ? 1 : 0
  }
}

export function columnStyle(
  layout: TableLayout | undefined,
  id: string,
): CSSProperties | undefined {
  if (!layout) return
  const width = layout.widths[id]
  const size =
    typeof width === 'number' && Number.isFinite(width) ? Math.min(640, Math.max(80, width)) : 180
  return {
    width: size,
    minWidth: size,
    maxWidth: size,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  }
}
