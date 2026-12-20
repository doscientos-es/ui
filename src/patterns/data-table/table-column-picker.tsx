import { Columns3 } from 'lucide-react'

import { Button } from '../../components/actions/button/button'
import { Checkbox } from '../../components/forms/checkbox/checkbox'
import { Popover } from '../../components/overlays/popover/popover'
import { useUiMessages } from '../../foundations/ui-messages/ui-messages'
import type { TableColumns } from './use-table-columns'

export type TableColumnPickerProps<Id extends string> = {
  columns: TableColumns<Id>
  compactMobile?: boolean
}

/** Controlled visibility picker shared by native tables and DataTable. */
export function TableColumnPicker<Id extends string>({
  columns,
  compactMobile = false,
}: TableColumnPickerProps<Id>) {
  const { dataTable } = useUiMessages()
  const { options, visible, onChange, onReset } = columns
  if (!options.length) return null
  const selected = new Set(visible)
  const shown = options.filter(({ id, required }) => required || selected.has(id))
  return (
    <Popover
      title={dataTable.visibleColumns}
      placement="bottom end"
      className="w-64 max-w-[calc(100vw-2rem)]"
      trigger={
        <Button type="button" variant="outline" size="sm">
          <Columns3 aria-hidden="true" className="size-4" />
          <span className={compactMobile ? 'max-sm:sr-only' : undefined}>{dataTable.columns}</span>
          {shown.length < options.length && (
            <span className="text-muted-foreground text-xs tabular-nums">
              {shown.length}/{options.length}
            </span>
          )}
        </Button>
      }
    >
      <div className="grid max-h-[55dvh] overflow-y-auto p-1">
        {options.map(({ id, label, required }) => {
          const checked = Boolean(required || selected.has(id))
          return (
            <Checkbox
              key={id}
              className="hover:bg-muted min-h-11 rounded-md px-2"
              isSelected={checked}
              isDisabled={required || (!columns.allowEmpty && checked && shown.length === 1)}
              onChange={(active) => {
                const next = new Set(shown.map((item) => item.id))
                if (active) next.add(id)
                else next.delete(id)
                onChange(options.map((item) => item.id).filter((key) => next.has(key)))
              }}
            >
              {label}
            </Checkbox>
          )
        })}
      </div>
      {onReset && (
        <Button type="button" variant="ghost" size="sm" onPress={onReset}>
          {dataTable.resetColumns}
        </Button>
      )}
    </Popover>
  )
}
