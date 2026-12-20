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
import { useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Dialog } from 'react-aria-components'
import { DayPicker, getDefaultClassNames, type DayPickerProps } from 'react-day-picker'
import { ca, enUS, es } from 'react-day-picker/locale'

import { useUiLocale } from '../../../foundations/ui-messages/ui-messages'
import { cn } from '../../../utils/cn'
import { Button } from '../../actions/button/button'
import { Popover } from '../../overlays/popover/popover'
import { Tooltip } from '../../overlays/tooltip/tooltip'
import {
  calendarDate,
  dateRangePresets,
  dateValue,
  selectRangeDay,
  type DateRangePreset,
} from './date-range'
import {
  dateRangeLabels,
  type DateRangePickerLabels,
  type DateRangePresetKey,
  type DateRangePresetLabels,
} from './date-range-labels'

export type { DateRangePreset } from './date-range'
export type {
  DateRangePickerLabels,
  DateRangePresetKey,
  DateRangePresetLabels,
} from './date-range-labels'

type DateRangeCalendarProps = {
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
  /** Inclusive earliest selectable local date (YYYY-MM-DD). */
  minDate?: string
  /** Inclusive latest selectable local date (YYYY-MM-DD). */
  maxDate?: string
  /** Initial visible month (local YYYY-MM-DD); the day is ignored. */
  defaultMonth?: string
  /** Show accessible month and year dropdowns for quick navigation. */
  monthYearSelect?: boolean
  /** Select both bounds in one click for a single day; presets can still supply ranges. */
  selectionMode?: 'range' | 'day'
  /** Disable selection and navigation, keeping the selected range visible. */
  isDisabled?: boolean
  /** BCP 47 locale used for dates and the built-in Spanish, Catalan or English copy. */
  locale?: string
  /** Override visible and screen-reader labels in the app. */
  labels?: Partial<DateRangePickerLabels>
  /** Override the text of the built-in shortcuts without reimplementing date arithmetic. */
  presetLabels?: Partial<DateRangePresetLabels>
  /** Choose and order the built-in shortcuts, or pass [] to hide them. */
  presetKeys?: readonly DateRangePresetKey[]
  /** Provide custom shortcuts; takes precedence over presetKeys and presetLabels. */
  presets?: readonly DateRangePreset[]
  /** Override the formatted text in the trigger (including open bounds). */
  formatSummary?: (range: { start: string; end: string }) => string
}

export type DateRangePickerProps = DateRangeCalendarProps & {
  /** Show a clear action inside the closed field when it has a value. */
  clearable?: boolean
  /** Display the current dates without allowing edits. */
  isReadOnly?: boolean
}

function useDateRangeLocale({
  locale: localeProp,
  labels,
  presetLabels,
}: Pick<DateRangePickerProps, 'locale' | 'labels' | 'presetLabels'>) {
  const { region } = useUiLocale()
  const locale = localeProp ?? region
  return useMemo(() => {
    const language = locale.split('-')[0]?.toLowerCase()
    const messages = dateRangeLabels(locale, labels, presetLabels)
    const format = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory' })
    const dateFormat = format({
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    const fullDate = format({ dateStyle: 'full' })
    const month = format({ month: 'long', year: 'numeric' })
    const weekday = format({ weekday: 'long' })
    const shortWeekday = format({ weekday: 'short' })
    const day = format({ day: 'numeric' })
    const calendarLabels: DayPickerProps['labels'] = {
      labelNav: () => messages.navigation,
      labelGrid: (date) => month.format(date),
      labelWeekday: (date) => weekday.format(date),
      labelPrevious: () => messages.previousMonth,
      labelNext: () => messages.nextMonth,
      labelMonthDropdown: () => messages.monthDropdown,
      labelYearDropdown: () => messages.yearDropdown,
      labelDayButton: (date, modifiers) =>
        [
          fullDate.format(date),
          modifiers.today && messages.today,
          modifiers.range_start && modifiers.range_end
            ? messages.singleDay
            : modifiers.range_start || modifiers.openRangeStart
              ? messages.rangeStart
              : modifiers.range_end || modifiers.openRangeEnd
                ? messages.rangeEnd
                : modifiers.selected && messages.selected,
        ]
          .filter(Boolean)
          .join(', '),
    }

    return {
      lang: locale,
      messages,
      dateFormat,
      calendarLocale: language === 'ca' ? ca : language === 'en' ? enUS : es,
      calendarLabels,
      formatters:
        language === 'es'
          ? undefined
          : {
              formatCaption: (date: Date) => month.format(date),
              formatWeekdayName: (date: Date) => shortWeekday.format(date),
              formatDay: (date: Date) => day.format(date),
            },
    }
  }, [locale, labels, presetLabels])
}

// Isolate from the default DayPicker stylesheet used by some consumers.
const calendarClassNames = Object.fromEntries(
  Object.entries(getDefaultClassNames()).map(([key, name]) => [key, `dsc-${name}`]),
)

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

function Boundary({
  label,
  value,
  empty,
  dateFormat,
}: {
  label: string
  value: string
  empty: string
  dateFormat: Intl.DateTimeFormat
}) {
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
export function DateRangeCalendar(props: DateRangeCalendarProps) {
  const localization = useDateRangeLocale(props)
  return <DateRangeContent {...props} localization={localization} />
}

function DateRangeContent({
  start,
  end,
  onChange,
  label,
  allowOpenStart = false,
  allowOpenEnd = false,
  today = dateValue(new Date()),
  minDate,
  maxDate,
  defaultMonth,
  monthYearSelect = false,
  selectionMode = 'range',
  isDisabled = false,
  presets,
  presetKeys,
  onDone,
  localization,
}: DateRangeCalendarProps & {
  onDone?: () => void
  localization: ReturnType<typeof useDateRangeLocale>
}) {
  const { messages, dateFormat, calendarLabels, calendarLocale, lang, formatters } = localization
  const shortcuts = presets ?? dateRangePresets(today, messages.presets, presetKeys)
  // A fixed-width local ISO day sorts chronologically without a UTC conversion.
  const clampDay = (day: string) =>
    minDate && day < minDate ? minDate : maxDate && day > maxDate ? maxDate : day
  const isAllowed = (day: string) => !day || clampDay(day) === day
  const isAllowedShortcut = ({ start, end }: DateRangePreset) =>
    [start, end].every((day) => !day || (dateValue(calendarDate(day)) === day && isAllowed(day))) &&
    (!start || !end || start <= end)
  const [month, setMonth] = useState(() => calendarDate(defaultMonth || start || end || today))
  const monthDay = dateValue(month)
  const boundedMonthDay = clampDay(monthDay)
  const visibleMonth = boundedMonthDay === monthDay ? month : calendarDate(boundedMonthDay)
  const selected =
    start || end
      ? { from: calendarDate(start || end), to: start && end ? calendarDate(end) : undefined }
      : undefined

  return (
    <fieldset
      data-slot="date-range-calendar"
      data-layout={onDone ? 'popover' : 'inline'}
      disabled={isDisabled}
      lang={lang}
      aria-label={label}
    >
      <dl className="sr-only" aria-live="polite">
        <Boundary
          label={messages.from}
          value={start}
          empty={end ? messages.noStart : messages.unselected}
          dateFormat={dateFormat}
        />
        <Boundary
          label={messages.to}
          value={end}
          empty={start && allowOpenEnd ? messages.noEnd : messages.unselected}
          dateFormat={dateFormat}
        />
      </dl>
      <div className="dsc-range-layout" data-has-presets={shortcuts.length > 0}>
        {shortcuts.length > 0 && (
          <fieldset className="dsc-range-presets" aria-label={messages.shortcuts}>
            {shortcuts.map((preset) => {
              const active = preset.start === start && preset.end === end
              return (
                <Button
                  key={preset.label}
                  type="button"
                  variant={active ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(
                    'dsc-range-preset h-auto justify-between gap-1.5 text-start whitespace-normal',
                    active && 'bg-primary/10 text-foreground hover:bg-primary/15',
                  )}
                  aria-pressed={active}
                  isDisabled={isDisabled || !isAllowedShortcut(preset)}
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
            locale={calendarLocale}
            weekStartsOn={1}
            lang={lang}
            {...(formatters ? { formatters } : {})}
            navLayout="around"
            captionLayout={monthYearSelect ? 'dropdown' : 'label'}
            {...(minDate ? { startMonth: calendarDate(minDate.slice(0, 7) + '-01') } : {})}
            {...(maxDate ? { endMonth: calendarDate(maxDate.slice(0, 7) + '-01') } : {})}
            showOutsideDays
            month={visibleMonth}
            onMonthChange={setMonth}
            disabled={(day) => isDisabled || !isAllowed(dateValue(day))}
            disableNavigation={isDisabled}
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
              const date = dateValue(day)
              if (isDisabled || !isAllowed(date)) return
              const next =
                selectionMode === 'day'
                  ? { start: date, end: date }
                  : selectRangeDay(start, end, date)
              onChange(next.start, next.end)
            }}
          />
          <p data-slot="date-range-instructions" className="sr-only" aria-live="polite">
            {selectionMode === 'day'
              ? messages.singleDayHint
              : start && !end
                ? messages.lastDayHint
                : messages.firstDayHint}
          </p>
        </div>
      </div>
      {(start || end || onDone) && (
        <div className="dsc-range-footer">
          <div className="dsc-range-actions">
            {!onDone && (start || end) && (
              <ClearDates
                label={messages.clear}
                isDisabled={isDisabled}
                onClear={() => onChange('', '')}
              />
            )}
            {allowOpenStart && start && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="dsc-range-action text-muted-foreground"
                isDisabled={isDisabled}
                onPress={() => onChange('', end || start)}
              >
                {messages.onlyBefore}
              </Button>
            )}
            {allowOpenEnd && start && end && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="dsc-range-action text-muted-foreground"
                isDisabled={isDisabled}
                onPress={() => onChange(start, '')}
              >
                {allowOpenStart ? messages.onlyAfter : messages.unknownEnd}
              </Button>
            )}
          </div>
          {onDone && (
            <Button
              type="button"
              size="sm"
              className="dsc-range-action"
              isDisabled={isDisabled}
              onPress={onDone}
            >
              {messages.done}
            </Button>
          )}
        </div>
      )}
    </fieldset>
  )
}

function ClearDates({
  label,
  onClear,
  className,
  isDisabled,
}: {
  label: string
  onClear: () => void
  className?: string
  isDisabled?: boolean
}) {
  return (
    <Tooltip label={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn('dsc-range-clear text-muted-foreground', className)}
        aria-label={label}
        isDisabled={isDisabled}
        onPress={onClear}
      >
        <X aria-hidden="true" className="size-3.5" />
      </Button>
    </Tooltip>
  )
}

// React Aria portals outside the trigger's DOM tree. Resolve the host's public
// tokens first: an inherited --ui-* alias may already have resolved at :root.
const popoverThemeTokens = [
  'radius',
  'background',
  'foreground',
  'card',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'border',
  'input',
  'ring',
  'surface-subtle',
] as const

function readPopoverTheme(trigger: HTMLElement | null): CSSProperties | undefined {
  const style = trigger?.ownerDocument.defaultView?.getComputedStyle(trigger)
  if (!style) return undefined

  const theme: Record<string, string> = {}
  for (const token of popoverThemeTokens) {
    const name = `--ui-${token}`
    const value =
      style.getPropertyValue(`--${token}`).trim() ||
      (token === 'ring' && theme['--ui-primary']) ||
      style.getPropertyValue(name).trim()
    if (value) theme[name] = value
  }
  return theme
}

/** Labeled button and popover for an inclusive range of local calendar dates. */
export function DateRangePicker(props: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [popoverTheme, setPopoverTheme] = useState<CSSProperties>()
  const labelId = useId()
  const valueId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const {
    start,
    end,
    label,
    allowOpenStart,
    allowOpenEnd,
    formatSummary,
    clearable = false,
    isDisabled = false,
    isReadOnly = false,
  } = props
  const localization = useDateRangeLocale(props)
  const { messages, dateFormat } = localization
  const hasSelection = Boolean(start || end)
  const locked = isDisabled || isReadOnly
  const showClear = clearable && hasSelection && !locked
  if (locked && isOpen) setIsOpen(false)
  const from = start ? dateFormat.format(calendarDate(start)) : ''
  const to = end ? dateFormat.format(calendarDate(end)) : ''
  const defaultSummary =
    from && to
      ? start === end
        ? from
        : `${from} – ${to}`
      : from
        ? allowOpenEnd && !allowOpenStart
          ? `${from} – ${messages.noEnd}`
          : `${messages.from} ${from}`
        : to
          ? `${messages.to} ${to}`
          : messages.empty
  const summary = formatSummary?.({ start: from, end: to }) ?? defaultSummary

  return (
    <div data-slot="date-range-picker" lang={localization.lang} className="grid min-w-0 gap-1.5">
      <span id={labelId} className="text-sm font-medium">
        {label}
      </span>
      <div className="dsc-range-trigger-field">
        <Popover
          isOpen={isOpen && !locked}
          onOpenChange={(open) => {
            if (open) setPopoverTheme(readPopoverTheme(triggerRef.current))
            setIsOpen(open)
          }}
          style={popoverTheme}
          placement="bottom start"
          className={cn(
            'dsc-range-popover bg-card p-0',
            (props.presets ?? props.presetKeys)?.length === 0 && 'dsc-range-popover--calendar-only',
          )}
          trigger={
            <Button
              type="button"
              variant="outline"
              ref={triggerRef}
              isDisabled={locked}
              className={cn(
                'dsc-range-trigger w-full min-w-0 justify-start',
                showClear && 'pe-(--dsc-range-clear-padding)',
              )}
              aria-labelledby={`${labelId} ${valueId}`}
            >
              <CalendarDays aria-hidden="true" className="text-muted-foreground size-4" />
              <span id={valueId} className="min-w-0 flex-1 truncate text-left">
                {summary}
              </span>
              {!showClear && !locked && (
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
            <DateRangeContent
              {...props}
              localization={localization}
              onDone={() => setIsOpen(false)}
            />
          </Dialog>
        </Popover>
        {showClear && (
          <ClearDates
            label={messages.clear}
            className="dsc-range-trigger-clear"
            onClear={() => {
              setIsOpen(false)
              props.onChange('', '')
              triggerRef.current?.focus()
            }}
          />
        )}
      </div>
    </div>
  )
}
