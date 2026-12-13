'use client'

import { CalendarDays, Check, ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { Dialog } from 'react-aria-components'
import { DayPicker, getDefaultClassNames, type DayPickerProps } from 'react-day-picker'
import { es } from 'react-day-picker/locale'

import { Button } from '../button/button'
import { Popover } from '../popover/popover'
import {
  calendarDate,
  dateRangePresets,
  dateValue,
  selectRangeDay,
  type DateRangePreset,
} from './date-range'

export type { DateRangePreset } from './date-range'

export type DateRangePickerProps = {
  /** Local `YYYY-MM-DD`, or an empty string if there is no start. */
  start: string
  /** Inclusive local `YYYY-MM-DD`, or an empty string if there is no end. */
  end: string
  onChange: (start: string, end: string) => void
  label: string
  allowOpenStart?: boolean
  allowOpenEnd?: boolean
  /** Override the local day used by the calendar and the default shortcuts. */
  today?: string
  /** Replace the default Spanish shortcuts; pass [] to hide them. */
  presets?: readonly DateRangePreset[]
}

const dateFormat = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const fullDateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full' })
// Isolate from the default DayPicker stylesheet used by some consumers.
const calendarClassNames = Object.fromEntries(
  Object.entries(getDefaultClassNames()).map(([key, name]) => [key, `dsc-${name}`]),
)
const calendarLabels: DayPickerProps['labels'] = {
  labelPrevious: () => 'Mes anterior',
  labelNext: () => 'Mes siguiente',
  labelDayButton: (date, modifiers) =>
    [
      fullDateFormat.format(date),
      modifiers.today && 'hoy',
      modifiers.range_start && modifiers.range_end
        ? 'rango de un día'
        : modifiers.range_start || modifiers.openRangeStart
          ? 'inicio del rango'
          : modifiers.range_end || modifiers.openRangeEnd
            ? 'fin del rango'
            : modifiers.selected && 'seleccionado',
    ]
      .filter(Boolean)
      .join(', '),
}

function Boundary({ label, value, empty }: { label: string; value: string; empty: string }) {
  return (
    <div className="border-border bg-surface-subtle min-w-0 rounded-lg border px-2.5 py-2">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="m-0 font-medium tabular-nums">
        {value ? <time dateTime={value}>{dateFormat.format(calendarDate(value))}</time> : empty}
      </dd>
    </div>
  )
}

/** Inline range selection for filters and custom overlays. Changes are emitted as you select. */
export function DateRangeCalendar({
  start,
  end,
  onChange,
  label,
  allowOpenStart = false,
  allowOpenEnd = false,
  today = dateValue(new Date()),
  presets = dateRangePresets(today),
}: DateRangePickerProps) {
  const [month, setMonth] = useState(() => calendarDate(start || end || today))
  const selected =
    start || end
      ? { from: calendarDate(start || end), to: start && end ? calendarDate(end) : undefined }
      : undefined

  return (
    <fieldset data-slot="date-range-calendar" aria-label={label}>
      <div className="dsc-range-layout" data-has-presets={presets.length > 0}>
        {presets.length > 0 && (
          <fieldset className="dsc-range-presets" aria-label="Atajos de fecha">
            {presets.map((preset) => {
              const active = preset.start === start && preset.end === end
              return (
                <Button
                  key={preset.label}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="dsc-range-preset"
                  aria-pressed={active}
                  onPress={() => {
                    onChange(preset.start, preset.end)
                    setMonth(calendarDate(preset.start || preset.end || today))
                  }}
                >
                  {preset.label}
                  {active && <Check aria-hidden="true" className="size-3.5" />}
                </Button>
              )
            })}
          </fieldset>
        )}
        <div className="dsc-range-main">
          <dl className="m-0 grid grid-cols-2 gap-2 text-sm" aria-live="polite">
            <Boundary label="Desde" value={start} empty={end ? 'Sin inicio' : 'Sin seleccionar'} />
            <Boundary
              label="Hasta"
              value={end}
              empty={start && allowOpenEnd ? 'Sin fin' : 'Sin seleccionar'}
            />
          </dl>
          <DayPicker
            mode="range"
            locale={es}
            weekStartsOn={1}
            lang="es"
            navLayout="around"
            fixedWeeks
            showOutsideDays
            month={month}
            onMonthChange={setMonth}
            today={calendarDate(today)}
            labels={calendarLabels}
            classNames={calendarClassNames}
            modifiers={{
              openRangeStart: start && !end ? selected?.from : undefined,
              openRangeEnd: end && !start ? selected?.from : undefined,
            }}
            selected={selected}
            onSelect={(_range, day) => {
              const next = selectRangeDay(start, end, dateValue(day))
              onChange(next.start, next.end)
            }}
          />
          <p
            data-slot="date-range-instructions"
            className="text-muted-foreground text-xs"
            aria-live="polite"
          >
            {start && !end
              ? 'Elige el último día. Para un solo día, repite el primero.'
              : 'Elige el primer día y después el último.'}
          </p>
        </div>
      </div>
      {(start || end) && (
        <div className="border-border flex flex-wrap gap-x-4 gap-y-1 border-t px-3 py-2">
          <Button
            type="button"
            variant="link"
            size="sm"
            className="min-h-10 px-0"
            onPress={() => onChange('', '')}
          >
            Limpiar fechas
          </Button>
          {allowOpenStart && start && (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="min-h-10 px-0"
              onPress={() => onChange('', end || start)}
            >
              Filtrar solo hasta
            </Button>
          )}
          {allowOpenEnd && start && end && (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="min-h-10 px-0"
              onPress={() => onChange(start, '')}
            >
              {allowOpenStart ? 'Filtrar solo desde' : 'Dejar fin desconocido'}
            </Button>
          )}
        </div>
      )}
    </fieldset>
  )
}

/** Labeled button and popover for an inclusive range of local calendar dates. */
export function DateRangePicker(props: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const labelId = useId()
  const valueId = useId()
  const { start, end, label } = props
  const from = start ? dateFormat.format(calendarDate(start)) : ''
  const to = end ? dateFormat.format(calendarDate(end)) : ''
  const summary =
    from && to
      ? start === end
        ? from
        : `${from} – ${to}`
      : from
        ? `Desde ${from}`
        : to
          ? `Hasta ${to}`
          : 'Selecciona fechas'

  return (
    <div data-slot="date-range-picker" className="grid min-w-0 gap-1.5">
      <span id={labelId} className="text-sm font-medium">
        {label}
      </span>
      <Popover
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom start"
        className="dsc-range-popover bg-card p-0"
        trigger={
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-11 w-full justify-start px-3 py-2"
            aria-labelledby={`${labelId} ${valueId}`}
          >
            <CalendarDays aria-hidden="true" className="text-muted-foreground size-4" />
            <span id={valueId} className="min-w-0 flex-1 truncate text-left">
              {summary}
            </span>
            <ChevronDown aria-hidden="true" className="text-muted-foreground size-4" />
          </Button>
        }
      >
        <Dialog aria-label={label} className="outline-none">
          <DateRangeCalendar {...props} />
          <div className="border-border flex justify-end border-t px-3 py-2">
            <Button type="button" onPress={() => setIsOpen(false)}>
              Listo
            </Button>
          </div>
        </Dialog>
      </Popover>
    </div>
  )
}
