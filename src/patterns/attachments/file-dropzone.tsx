import { FileUp } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { useUiLocale } from '../../foundations/ui-messages/ui-messages'
import { attachmentMessages } from './messages'

export type FileDropzoneProps = {
  onFiles: (files: readonly File[]) => void
  /** Called before validating a new selection, including rejected replacements. */
  onSelectStart?: () => void
  accept?: string
  capture?: 'user' | 'environment'
  multiple?: boolean
  maxBytes?: number
  isDisabled?: boolean
  label?: string
  description?: ReactNode
}

function matches(file: File, accept: string) {
  const formats = accept
    .toLowerCase()
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  return (
    !formats.length ||
    formats.some((format) => {
      if (format.startsWith('.')) return file.name.toLowerCase().endsWith(format)
      return format.endsWith('/*')
        ? file.type.toLowerCase().startsWith(format.slice(0, -1))
        : file.type.toLowerCase() === format
    })
  )
}

/** Selection only. The server must validate content, size and permissions before storage. */
export function FileDropzone({
  onFiles,
  onSelectStart,
  accept = '',
  capture,
  multiple = false,
  maxBytes,
  isDisabled = false,
  label,
  description,
}: FileDropzoneProps) {
  const { locale } = useUiLocale()
  const copy = attachmentMessages[locale]
  const id = useId()
  const [dragging, setDragging] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const caption = label ?? (multiple ? copy.multiple : copy.choose)
  function select(files: readonly File[]) {
    if (isDisabled || files.length === 0) return
    onSelectStart?.()
    const rejected =
      (!multiple && files.length > 1) ||
      files.some(
        (file) => !matches(file, accept) || (maxBytes !== undefined && file.size > maxBytes),
      )
    setInvalid(rejected)
    if (!rejected) onFiles(files)
  }
  return (
    <div data-slot="file-dropzone" className="grid min-w-0 gap-2">
      <label
        htmlFor={id}
        data-dragging={dragging || undefined}
        data-disabled={isDisabled || undefined}
        className="border-border focus-within:ring-ring data-dragging:border-primary data-dragging:bg-muted hover:bg-muted/50 relative grid min-h-28 cursor-pointer justify-items-center gap-1 rounded-xl border border-dashed p-4 text-center text-sm focus-within:ring-2 data-disabled:cursor-not-allowed data-disabled:opacity-60 motion-safe:transition-colors"
      >
        <FileUp aria-hidden="true" className="size-5" />
        <span className="font-medium">{caption}</span>
        <span id={id + '-hint'} className="text-muted-foreground text-xs">
          {description ?? copy.drop}
        </span>
        <input
          id={id}
          type="file"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          aria-label={caption}
          aria-describedby={invalid ? id + '-hint ' + id + '-error' : id + '-hint'}
          aria-invalid={invalid || undefined}
          disabled={isDisabled}
          accept={accept || undefined}
          capture={capture}
          multiple={multiple}
          onDragOver={(event) => {
            event.preventDefault()
            if (!isDisabled) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            select(Array.from(event.dataTransfer.files))
          }}
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? [])
            event.currentTarget.value = ''
            select(files)
          }}
        />
      </label>
      {invalid && (
        <p id={id + '-error'} role="alert" className="text-destructive text-sm">
          {copy.invalid}
        </p>
      )}
    </div>
  )
}
