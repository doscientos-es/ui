import { useState } from 'react'

import { Button } from '../../components/actions/button/button'
import { Popover } from '../../components/overlays/popover/popover'
import { useUiLocale, useUiMessages } from '../../foundations/ui-messages/ui-messages'
import { tableColumnOrder, type TableLayout } from './column-layout'
export function TableLayoutMenu({
  columns,
  value,
  onChange,
}: {
  columns: readonly { id: string; label: string }[]
  value: TableLayout
  onChange: (layout: TableLayout) => void
}) {
  const { labels } = useUiLocale()
  const { dataTable } = useUiMessages()
  const [drag, setDrag] = useState<string>()
  const order = tableColumnOrder(
    columns.map((c) => c.id),
    value,
  )
  function move(id: string, index: number) {
    if (index < 0 || index >= order.length || id === order[index]) return
    const next = order.filter((item) => item !== id)
    next.splice(index, 0, id)
    onChange({
      ...value,
      order: next,
      left: value.left === id ? undefined : value.left,
      right: value.right === id ? undefined : value.right,
    })
  }
  return (
    <Popover
      title={dataTable.columns}
      trigger={labels.density + ' · ' + dataTable.columns}
      className="w-80 max-w-[calc(100vw-2rem)] p-3"
    >
      <div className="grid max-h-[60dvh] gap-3 overflow-auto">
        <Button
          type="button"
          variant="outline"
          aria-pressed={value.density === 'compact'}
          onPress={() =>
            onChange({ ...value, density: value.density === 'compact' ? 'comfortable' : 'compact' })
          }
        >
          {labels.compact}
        </Button>
        {order.map((id, index) => {
          const label = columns.find((c) => c.id === id)?.label ?? id
          return (
            <fieldset key={id} className="grid gap-2 border-b pb-2">
              <legend>
                <button
                  type="button"
                  className="cursor-grab font-medium"
                  aria-label={labels.move + ' ' + label}
                  onClick={() => move(id, index === order.length - 1 ? 0 : index + 1)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (drag) move(drag, index)
                    setDrag(undefined)
                  }}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', id)
                    setDrag(id)
                  }}
                  onDragEnd={() => setDrag(undefined)}
                >
                  {label}
                </button>
              </legend>
              <div className="flex items-center gap-1">
                {([-1, 1] as const).map((delta) => (
                  <Button
                    key={delta}
                    variant="outline"
                    size="sm"
                    type="button"
                    aria-label={[labels.move, label, delta < 0 ? labels.left : labels.right].join(
                      ' ',
                    )}
                    isDisabled={!order[index + delta]}
                    onPress={() => move(id, index + delta)}
                  >
                    {delta < 0 ? '←' : '→'}
                  </Button>
                ))}
                <select
                  className="bg-background rounded-md border p-1"
                  aria-label={labels.pin + ' ' + label}
                  value={value.left === id ? 'left' : value.right === id ? 'right' : ''}
                  onChange={(e) => {
                    const side = e.target.value
                    onChange({
                      ...value,
                      left: side === 'left' ? id : value.left === id ? undefined : value.left,
                      right: side === 'right' ? id : value.right === id ? undefined : value.right,
                    })
                  }}
                >
                  <option value="">{labels.none}</option>
                  <option value="left">{labels.left}</option>
                  <option value="right">{labels.right}</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm">
                {labels.width}
                <input
                  type="range"
                  min={80}
                  max={640}
                  step={10}
                  value={value.widths[id] ?? 180}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      widths: { ...value.widths, [id]: e.target.valueAsNumber },
                    })
                  }
                />
                {value.widths[id] ?? 180}
              </label>
            </fieldset>
          )
        })}
        <Button
          type="button"
          variant="ghost"
          onPress={() => onChange({ order: [], widths: {}, density: 'comfortable' })}
        >
          {labels.reset}
        </Button>
      </div>
    </Popover>
  )
}
