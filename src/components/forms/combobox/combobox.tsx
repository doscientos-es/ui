import { Fragment, useMemo, useState, type ReactNode } from 'react'
import {
  ComboBox as AriaComboBox,
  ComboBoxValue,
  FieldError,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Text,
  type ComboBoxProps,
  type InputProps,
  type Key,
  type ListBoxItemProps,
  type ListBoxProps,
} from 'react-aria-components'

import { floatingSurfaceClassName } from '../../../foundations/floating-surface'
import { textControlClassName } from '../../../foundations/text-control'
import { useUiMessages } from '../../../foundations/ui-messages/ui-messages'
import { cn } from '../../../utils/cn'
import { rankSearchItems } from '../../../utils/fuzzy-search'
import { getTextMatchParts } from '../../../utils/text-match'
import type { ComboboxFilterMode } from './combobox-filter-mode'
import { useSelectedLabel } from './use-selected-label'

export type { ComboboxFilterMode } from './combobox-filter-mode'

export const Combobox = AriaComboBox
export { ComboBoxValue as ComboboxValue }
export type { ComboBoxProps }

export function ComboboxInput({ className, ...props }: InputProps) {
  return (
    <Input
      data-slot="combobox-input"
      className={cn(textControlClassName, 'h-9 px-2.5', className)}
      {...props}
    />
  )
}
export function ComboboxContent({ className, ...props }: React.ComponentProps<typeof Popover>) {
  return (
    <Popover
      data-slot="combobox-content"
      className={(state) =>
        cn(
          floatingSurfaceClassName,
          'border-border bg-background text-foreground max-h-72 w-(--trigger-width) overflow-hidden rounded-xl border p-1.5',
          typeof className === 'function' ? className(state) : className,
        )
      }
      {...props}
    />
  )
}
export function ComboboxList<T extends object>({
  className,
  emptyState,
  ...props
}: ListBoxProps<T> & { emptyState?: React.ReactNode }) {
  return (
    <ListBox
      data-slot="combobox-list"
      className={(state) =>
        cn(
          'max-h-64 overflow-y-auto',
          typeof className === 'function' ? className(state) : className,
        )
      }
      renderEmptyState={emptyState ? () => emptyState : undefined}
      {...props}
    />
  )
}
export function ComboboxItem<T extends object>({
  className,
  children,
  ...props
}: ListBoxItemProps<T>) {
  return (
    <ListBoxItem
      data-slot="combobox-item"
      className={(state) =>
        cn(
          'data-focused:bg-muted data-focused:text-foreground data-hovered:bg-muted flex w-full cursor-default items-center justify-between rounded-md px-2 py-2 text-sm transition-colors outline-none data-disabled:pointer-events-none data-disabled:opacity-50',
          typeof className === 'function' ? className(state) : className,
        )
      }
      {...props}
    >
      {children}
    </ListBoxItem>
  )
}
export function HighlightMatch({
  text,
  query,
  className,
}: {
  text: string
  query: string
  className?: string
}) {
  return (
    <span className={className}>
      {getTextMatchParts(text, query).map((part, index) =>
        part.match ? (
          <mark
            key={`${part.text}-${index}`}
            className="bg-accent text-accent-foreground rounded px-0.5"
          >
            {part.text}
          </mark>
        ) : (
          <Fragment key={`${part.text}-${index}`}>{part.text}</Fragment>
        ),
      )}
    </span>
  )
}

export type AutocompleteComboboxProps<T extends object> = Omit<
  ComboBoxProps<T>,
  | 'children'
  | 'items'
  | 'inputValue'
  | 'onInputChange'
  | 'selectedKey'
  | 'defaultSelectedKey'
  | 'onSelectionChange'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'defaultFilter'
  | 'onKeyDown'
> & {
  items: readonly T[]
  getItemKey: (item: T) => Key
  getItemLabel: (item: T) => string
  renderItem?: (item: T, query: string) => ReactNode
  inputValue?: string
  onInputChange?: (value: string) => void
  value?: Key | null
  defaultValue?: Key | null
  onChange?: (value: Key | null, item?: T) => void
  label?: ReactNode
  description?: ReactNode
  errorMessage?: ReactNode
  emptyState?: ReactNode
  /** Use external for results already filtered and ordered by the caller. Defaults to fuzzy. */
  filterMode?: ComboboxFilterMode
  suggestion?: boolean
  placeholder?: string
  /** Keyboard handler for the underlying text input. */
  onKeyDown?: InputProps['onKeyDown']
}

/** A safe, keyboard-first autocomplete for users, contracts and other entities. */
export function AutocompleteCombobox<T extends object>({
  items,
  getItemKey,
  getItemLabel,
  renderItem,
  inputValue: controlledInputValue,
  onInputChange,
  value,
  defaultValue,
  onChange,
  label,
  description,
  errorMessage,
  emptyState: empty,
  filterMode = 'fuzzy',
  suggestion = true,
  placeholder,
  className,
  onKeyDown,
  ...props
}: AutocompleteComboboxProps<T>) {
  const { common } = useUiMessages()
  const emptyState =
    empty === undefined ? (
      <p className="text-muted-foreground px-3 py-7 text-center text-sm">{common.noResults}</p>
    ) : (
      empty
    )
  const [internalValue, setInternalValue] = useState<Key | null>(defaultValue ?? null)
  const [internalInputValue, setInternalInputValue] = useState(() => {
    const initialValue = value === undefined ? defaultValue : value
    const initialItem = items.find((item) => getItemKey(item) === initialValue)
    return initialItem ? getItemLabel(initialItem) : ''
  })
  const selectedItem =
    value === undefined ? undefined : items.find((item) => getItemKey(item) === value)
  const selectedLabel = selectedItem ? getItemLabel(selectedItem) : ''
  const isInputControlled = controlledInputValue !== undefined
  const [previousSelection, setPreviousSelection] = useState({
    value,
    selectedLabel,
    isInputControlled,
  })
  if (
    previousSelection.value !== value ||
    previousSelection.selectedLabel !== selectedLabel ||
    previousSelection.isInputControlled !== isInputControlled
  ) {
    setPreviousSelection({ value, selectedLabel, isInputControlled })
    if (
      value !== undefined &&
      !isInputControlled &&
      (filterMode !== 'external' || selectedItem || previousSelection.value !== value)
    )
      setInternalInputValue(selectedLabel)
  }
  const inputValue = controlledInputValue ?? internalInputValue
  const currentKey = value === undefined ? internalValue : value
  const cachedSelectedLabel = useSelectedLabel(items, currentKey, getItemKey, getItemLabel)
  const setInputValue = (value: string) => {
    setInternalInputValue(value)
    onInputChange?.(value)
  }
  const normalizedQuery = inputValue.trim().toLocaleLowerCase()
  const filteredItems = useMemo(
    () => (filterMode === 'external' ? items : rankSearchItems(items, inputValue, getItemLabel)),
    [filterMode, getItemLabel, items, inputValue],
  )
  const suggestedItem = useMemo(
    () =>
      filterMode === 'external' || !suggestion || !normalizedQuery
        ? undefined
        : items.find(
            (item) =>
              getItemLabel(item).toLocaleLowerCase().startsWith(normalizedQuery) &&
              getItemLabel(item).length > inputValue.length,
          ),
    [filterMode, getItemLabel, inputValue.length, items, normalizedQuery, suggestion],
  )
  const suggestionLabel = suggestedItem ? getItemLabel(suggestedItem) : undefined
  const selectItem = (key: Key | null, item?: T) => {
    if (value === undefined) setInternalValue(key)
    onChange?.(key, item)
  }
  const acceptSuggestion = () => {
    if (!suggestedItem || !suggestionLabel) return false
    setInputValue(suggestionLabel)
    selectItem(getItemKey(suggestedItem), suggestedItem)
    return true
  }
  const handleKeyDown = (event: Parameters<NonNullable<InputProps['onKeyDown']>>[0]) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if ((event.key === 'Tab' || event.key === 'Enter') && acceptSuggestion()) event.preventDefault()
  }
  return (
    <AriaComboBox<T>
      {...props}
      className={(state) =>
        cn(
          'group/combobox flex w-full flex-col gap-1.5',
          typeof className === 'function' ? className(state) : className,
        )
      }
      items={filteredItems}
      allowsEmptyCollection={props.allowsEmptyCollection ?? filterMode === 'external'}
      selectedKey={value === undefined ? internalValue : value}
      inputValue={inputValue}
      onInputChange={setInputValue}
      onBlur={(event) => {
        props.onBlur?.(event)
        if (
          filterMode === 'external' &&
          inputValue === '' &&
          currentKey !== null &&
          !items.some((item) => getItemKey(item) === currentKey)
        )
          selectItem(null)
      }}
      onSelectionChange={(key) => {
        if (
          filterMode === 'external' &&
          key === null &&
          currentKey !== null &&
          inputValue !== '' &&
          !items.some((item) => getItemKey(item) === currentKey)
        ) {
          if (cachedSelectedLabel !== undefined && cachedSelectedLabel !== inputValue)
            setInputValue(cachedSelectedLabel)
          return
        }
        const item = filteredItems.find((candidate) => getItemKey(candidate) === key)
        if (item) setInputValue(getItemLabel(item))
        selectItem(key, item)
      }}
    >
      {label && <Label className="text-foreground text-sm font-medium">{label}</Label>}
      <div className="relative">
        {suggestionLabel && (
          <span
            aria-hidden="true"
            className="text-muted-foreground/60 pointer-events-none absolute inset-y-0 left-2.5 z-0 flex items-center text-base whitespace-pre md:text-sm"
          >
            <span className="text-transparent">{inputValue}</span>
            {suggestionLabel.slice(inputValue.length)}
          </span>
        )}
        <ComboboxInput
          aria-label={label ? undefined : props['aria-label']}
          aria-autocomplete={suggestionLabel ? 'both' : 'list'}
          placeholder={placeholder}
          onKeyDown={handleKeyDown}
          className="relative z-10 bg-transparent"
        />
      </div>
      {description && (
        <Text slot="description" className="text-muted-foreground text-xs">
          {description}
        </Text>
      )}
      {errorMessage && <FieldError className="text-destructive text-xs">{errorMessage}</FieldError>}
      <ComboboxContent>
        <ComboboxList<T> emptyState={emptyState}>
          {(item) => (
            <ComboboxItem
              aria-label={renderItem ? undefined : getItemLabel(item)}
              id={getItemKey(item)}
              textValue={getItemLabel(item)}
            >
              {renderItem ? (
                renderItem(item, inputValue)
              ) : (
                <HighlightMatch text={getItemLabel(item)} query={inputValue} />
              )}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </AriaComboBox>
  )
}
