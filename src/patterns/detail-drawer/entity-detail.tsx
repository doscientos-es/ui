import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Button, LinkButton } from '../../components/actions/button/button'
import { CopyButton } from '../../components/actions/copy-button/copy-button'
import { FormFeedback } from '../../components/feedback/form-feedback/form-feedback'
import { useMutationFeedback } from '../../components/feedback/form-feedback/use-mutation-feedback'
import { TextField } from '../../components/forms/text-field/text-field'
import { useUiLocale, useUiMessages } from '../../foundations/ui-messages/ui-messages'
import { RecordDrawer, type RecordDrawerProps } from './record-drawer'

export type EntityDetailProps = RecordDrawerProps & {
  status?: ReactNode
  subtitle?: ReactNode
  onPrevious?: () => void
  onNext?: () => void
}
export function EntityDetail({
  children,
  status,
  subtitle,
  onPrevious,
  onNext,
  ...props
}: EntityDetailProps) {
  const { labels } = useUiLocale()
  const locked = props.isPending || props.isDirty
  return (
    <RecordDrawer {...props}>
      {(subtitle || status || onPrevious || onNext) && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {status}
          <span className="text-muted-foreground mr-auto text-sm">{subtitle}</span>
          {onPrevious && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              isDisabled={locked}
              onPress={onPrevious}
            >
              {labels.previous}
            </Button>
          )}
          {onNext && (
            <Button type="button" variant="outline" size="sm" isDisabled={locked} onPress={onNext}>
              {labels.next}
            </Button>
          )}
        </div>
      )}
      {children}
    </RecordDrawer>
  )
}
export function EntitySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-2 border-t py-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  )
}
export function EntityField({
  label,
  value,
  copyValue,
  href,
}: {
  label: string
  value: ReactNode
  copyValue?: string
  href?: string
}) {
  const { copyButton } = useUiMessages()
  return (
    <div className="grid gap-1 text-sm sm:grid-cols-[minmax(8rem,1fr)_2fr]">
      <span className="text-muted-foreground">{label}</span>
      <div className="flex min-w-0 items-center gap-2">
        {href ? (
          <LinkButton
            href={href}
            variant="link"
            className="h-auto min-w-0 justify-start px-0 wrap-anywhere whitespace-normal"
          >
            {value}
          </LinkButton>
        ) : (
          <span className="min-w-0 wrap-anywhere">{value ?? '—'}</span>
        )}
        {copyValue && (
          <CopyButton
            value={copyValue}
            aria-label={copyButton.copy + ' ' + label}
            variant="ghost"
            size="sm"
          />
        )}
      </div>
    </div>
  )
}

/** Key by record ID when navigating between records. Saves only on explicit submit. */
export function InlineEdit({
  label,
  value,
  onSave,
  validate,
  disabled = false,
}: {
  label: string
  value: string
  onSave: (next: string) => Promise<void>
  validate?: (next: string) => string | undefined
  disabled?: boolean
}) {
  const { common, formDialog } = useUiMessages()
  const { labels } = useUiLocale()
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const editing = draft !== null
  const { run, isPending, feedback, reset } = useMutationFeedback({ action: onSave })
  const restore = useRef(false)
  useEffect(() => {
    if (editing) input.current?.focus()
    else if (restore.current) {
      trigger.current?.focus()
      restore.current = false
    }
  }, [editing])
  function dismiss() {
    restore.current = true
    setDraft(null)
    setInvalid(undefined)
  }
  async function save() {
    if (draft === null || disabled || isPending) return
    const message = validate?.(draft)
    if (message) {
      setInvalid(message)
      input.current?.focus()
      return
    }
    if (draft === value || (await run(draft)) !== null) dismiss()
  }
  return (
    <div data-row-action="" className="grid gap-1">
      {editing ? (
        <div data-slot="inline-edit" className="flex flex-wrap items-end gap-2">
          <TextField
            ref={input}
            label={label}
            value={draft}
            disabled={disabled || isPending}
            errorMessage={invalid}
            onChange={(v) => {
              setDraft(v)
              setInvalid(undefined)
              reset()
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.key === 'Escape' || event.key === 'Enter') {
                event.preventDefault()
                event.stopPropagation()
                if (isPending) return
                if (event.key === 'Escape') {
                  reset()
                  dismiss()
                } else void save()
              }
            }}
          />
          <Button
            type="button"
            size="sm"
            isDisabled={disabled}
            isPending={isPending}
            onPress={() => void save()}
          >
            {formDialog.submit}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            isDisabled={isPending}
            onPress={() => {
              reset()
              dismiss()
            }}
          >
            {common.cancel}
          </Button>
        </div>
      ) : (
        <Button
          ref={trigger}
          type="button"
          size="sm"
          variant="ghost"
          className="justify-start"
          isDisabled={disabled}
          aria-label={labels.edit + ' ' + label + ' ' + value}
          onPress={() => {
            reset()
            setDraft(value)
          }}
        >
          {value || labels.edit}
        </Button>
      )}
      {feedback.state.status !== 'idle' && <FormFeedback {...feedback} />}
    </div>
  )
}
