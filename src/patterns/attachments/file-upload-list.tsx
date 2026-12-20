import { Button } from '../../components/actions/button/button'
import { useUiLocale, useUiMessages } from '../../foundations/ui-messages/ui-messages'
import type { UploadTaskStatus } from '../../hooks/use-upload-task'
import { attachmentMessages } from './messages'

export type UploadListItem = {
  id: string
  name: string
  status: UploadTaskStatus
  /** Percentage from 0 to 100. Leave unset for an indeterminate upload. */
  progress?: number | null
  error?: string
}
type FileAction = (id: string) => void
export type FileUploadListProps = {
  items: readonly UploadListItem[]
  onCancel?: FileAction
  onRetry?: FileAction
  onDownload?: FileAction
  onRemove?: FileAction
  onPreview?: FileAction
  label?: string
}

/** Controlled attachment list. The app supplies only permitted actions. */
export function FileUploadList({
  items,
  onCancel,
  onRetry,
  onDownload,
  onRemove,
  onPreview,
  label,
}: FileUploadListProps) {
  const { locale, labels } = useUiLocale()
  const { common } = useUiMessages()
  const copy = attachmentMessages[locale]
  if (!items.length) return null
  return (
    <ul
      data-slot="file-upload-list"
      aria-label={label ?? copy.attachments}
      className="divide-border divide-y"
    >
      {items.map((item) => {
        const active = item.status === 'uploading' || item.status === 'idle'
        const success = item.status === 'success'
        const progress =
          typeof item.progress === 'number' && Number.isFinite(item.progress)
            ? Math.min(100, Math.max(0, item.progress))
            : undefined
        function action(handler: FileAction | undefined, text: string) {
          if (!handler) return null
          return (
            <Button
              size="sm"
              variant="ghost"
              aria-label={text + ' ' + item.name}
              onPress={() => handler(item.id)}
            >
              {text}
            </Button>
          )
        }
        return (
          <li key={item.id} className="flex flex-wrap items-center gap-2 py-2">
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="truncate text-sm font-medium" title={item.name}>
                {item.name}
              </p>
              <output className="text-muted-foreground text-xs" aria-label={item.name}>
                {item.status === 'error' && item.error ? item.error : copy[item.status]}
              </output>
              {item.status === 'uploading' && (
                <progress
                  className="accent-primary h-2 w-full"
                  aria-label={copy.uploading + ' ' + item.name}
                  max={100}
                  value={progress}
                />
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {active && action(onCancel, common.cancel)}
              {success && action(onPreview, copy.preview)}
              {success && action(onDownload, copy.download)}
              {!active && !success && action(onRetry, labels.retry)}
              {!active && action(onRemove, labels.remove)}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
