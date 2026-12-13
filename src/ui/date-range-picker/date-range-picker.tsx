'use client'

import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  X,
} from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Dialog } from 'react-aria-components'
import { DayPicker, getDefaultClassNames, type DayPickerProps } from 'react-day-picker'
import { es } from 'react-day-picker/locale'

import { cn } from '../../lib/cn'
import { Button } from '../button/button'
import { Popover } from '../popover/popover'
import { Tooltip } from '../tooltip/tooltip'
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

const calendarComponents: DayPickerProps['components'] = {
  Chevron: ({ className, orientation }) => {
    const Icon =
      orientation === 'left'
        ? ChevronLeft
        : orientation === 'right'
          ? ChevronRight
          : orientation === 'up'
            ? ChevronUp
            : ChevronDown

    return <Icon className={className} aria-hidden="true" focusable="false" />
  },
}

function Boundary({ label, value, empty }: { label: string; value: string; empty: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {value ? <time dateTime={value}>{dateFormat.format(calendarDate(value))}</time> : empty}
      </dd>
    </div>
  )
}

/** Inline range selection for filters and custom overlays. Changes are emitted as you select. */
export function DateRangeCalendar(props: DateRangePickerProps) {
  return <DateRangeContent {...props} />
}

function DateRangeContent({
  start,
  end,
  onChange,
  label,
  allowOpenStart = false,
  allowOpenEnd = false,
  today = dateValue(new Date()),
  presets = dateRangePresets(today),
  onDone,
}: DateRangePickerProps & { onDone?: () => void }) {
  const [month, setMonth] = useState(() => calendarDate(start || end || today))
  const selected =
    start || end
      ? { from: calendarDate(start || end), to: start && end ? calendarDate(end) : undefined }
      : undefined

  return (
    <fieldset
      data-slot="date-range-calendar"
      data-layout={onDone ? 'popover' : 'inline'}
      aria-label={label}
    >
      <dl className="sr-only" aria-live="polite">
        <Boundary label="Desde" value={start} empty={end ? 'Sin inicio' : 'Sin seleccionar'} />
        <Boundary
          label="Hasta"
          value={end}
          empty={start && allowOpenEnd ? 'Sin fin' : 'Sin seleccionar'}
        />
      </dl>
      <div className="dsc-range-layout" data-has-presets={presets.length > 0}>
        {presets.length > 0 && (
          <fieldset className="dsc-range-presets" aria-label="Atajos de fecha">
            {presets.map((preset) => {
              const active = preset.start === start && preset.end === end
              return (
                <Button
                  key={preset.label}
                  type="button"
                  variant={active ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(
                    'dsc-range-preset h-auto justify-between gap-1.5 whitespace-normal text-start',
                    active && 'bg-primary/10 text-foreground hover:bg-primary/15',
                  )}
                  aria-pressed={active}
                  onPress={() => {
                    onChange(preset.start, preset.end)
                    setMonth(calendarDate(preset.start || preset.end || today))
                  }}
                >
                  <span>{preset.label}</span>
                  {active && <Check aria-hidden="true" className="size-3.5" />}
                </Button>
              )
            })}
          </fieldset>
        )}
        <div className="dsc-range-main">
          <DayPicker
            mode="range"
            locale={es}
            weekStartsOn={1}
            lang="es"
            navLayout="around"
            showOutsideDays
            month={month}
            onMonthChange={setMonth}
            today={calendarDate(today)}
            labels={calendarLabels}
            classNames={calendarClassNames}
            components={calendarComponents}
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
          <p data-slot="date-range-instructions" className="sr-only" aria-live="polite">
            {start && !end
              ? 'Elige el último día. Repite el primero para un solo día.'
              : 'Elige el inicio y el fin del rango.'}
          </p>
        </div>
      </div>
      {(start || end || onDone) && (
        <div className="dsc-range-footer">
          <div className="dsc-range-actions">
            {!onDone && (start || end) && <ClearDates onClear={() => onChange('', '')} />}
            {allowOpenStart && start && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="dsc-range-action text-muted-foreground"
                onPress={() => onChange('', end || start)}
              >
                Filtrar solo hasta
              </Button>
            )}
            {allowOpenEnd && start && end && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="dsc-range-action text-muted-foreground"
                onPress={() => onChange(start, '')}
              >
                {allowOpenStart ? 'Filtrar solo desde' : 'Dejar fin desconocido'}
              </Button>
            )}
          </div>
          {onDone && (
            <Button type="button" size="sm" className="dsc-range-action" onPress={onDone}>
              Listo
            </Button>
          )}
        </div>
      )}
    </fieldset>
  )
}

function ClearDates({ onClear, className }: { onClear: () => void; className?: string }) {
  return (
    <Tooltip label="Limpiar fechas">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn('dsc-range-clear text-muted-foreground', className)}
        aria-label="Limpiar fechas"
        onPress={onClear}
      >
        <X aria-hidden="true" className="size-3.5" />
      </Button>
    </Tooltip>
  )
}

/** Labeled button and popover for an inclusive range of local calendar dates. */
export function DateRangePicker(props: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const labelId = useId()
  const valueId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { start, end, label } = props
  const hasSelection = Boolean(start || end)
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
      <div className="dsc-range-trigger-field">
        <Popover
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          placement="bottom start"
          className={cn(
            'dsc-range-popover bg-card p-0',
            props.presets?.length === 0 && 'dsc-range-popover--calendar-only',
          )}
          trigger={
            <Button
              type="button"
              variant="outline"
              ref={triggerRef}
              className={cn(
                'w-full min-w-0 justify-start',
                hasSelection && 'dsc-range-trigger-selected',
              )}
              aria-labelledby={`${labelId} ${valueId}`}
            >
              <CalendarDays aria-hidden="true" className="text-muted-foreground size-4" />
              <span id={valueId} className="min-w-0 flex-1 truncate text-left">
                {summary}
              </span>
              {!hasSelection && (
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'text-muted-foreground size-4 motion-safe:transition-transform',
                    isOpen && 'rotate-180',
                  )}
                />
              )}
            </Button>
          }
        >
          <Dialog aria-label={label} className="outline-none">
            <DateRangeContent {...props} onDone={() => setIsOpen(false)} />
          </Dialog>
        </Popover>
        {hasSelection && (
          <ClearDates
            className="dsc-range-trigger-clear"
            onClear={() => {
              props.onChange('', '')
              triggerRef.current?.focus()
            }}
          />
        )}
      </div>
    </div>
  )
}
