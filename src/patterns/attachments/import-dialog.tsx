import { useEffect, useRef, useState, type ReactNode } from 'react'

import {
  Table,
  TableHead,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from '../../components/data-display/table/table'
import { useUiLocale } from '../../foundations/ui-messages/ui-messages'
import { FormDialog } from '../form-dialog/form-dialog'
import { FileDropzone } from './file-dropzone'
import { attachmentMessages } from './messages'

export type ImportPreview<T> = {
  /** Opaque application data, never inferred from formatted preview cells. */
  payload: T
  /** Full row count. The preview can contain a smaller representative sample. */
  rowCount: number
  columns: readonly { id: string; label: string }[]
  rows: readonly { id: string; cells: Readonly<Record<string, string | number | null>> }[]
  /** Safe user-facing messages. Any issue blocks confirmation. */
  errors?: readonly string[]
}
export type ImportDialogProps<T> = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  accept?: string
  maxBytes?: number
  prepare: (file: File, signal: AbortSignal) => Promise<ImportPreview<T>>
  onImport: (payload: T) => Promise<void>
}

type Stage<T> =
  | { status: 'idle' | 'failed' }
  | { status: 'reading'; name: string }
  | { status: 'preview'; name: string; plan: ImportPreview<T> }

/** Preview and confirm an import. The application owns parsing, validation and persistence. */
export function ImportDialog<T>({ open, ...props }: ImportDialogProps<T>) {
  return open ? <Session {...props} /> : null
}

function Session<T>({
  onOpenChange,
  title,
  description,
  accept = '.csv,.xlsx',
  maxBytes,
  prepare,
  onImport,
}: Omit<ImportDialogProps<T>, 'open'>) {
  const { locale, labels } = useUiLocale()
  const copy = attachmentMessages[locale]
  const [stage, setStage] = useState<Stage<T>>({ status: 'idle' })
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const request = useRef<AbortController | null>(null)
  const locked = useRef(false)
  useEffect(
    () => () => {
      request.current?.abort()
    },
    [],
  )
  function reset() {
    request.current?.abort()
    setStage({ status: 'idle' })
    setFailed(false)
  }
  async function read(file: File) {
    const controller = new AbortController()
    request.current = controller
    setStage({ status: 'reading', name: file.name })
    try {
      const plan = await prepare(file, controller.signal)
      if (!controller.signal.aborted) setStage({ status: 'preview', plan, name: file.name })
    } catch {
      if (!controller.signal.aborted) setStage({ status: 'failed' })
    }
  }
  const plan = stage.status === 'preview' ? stage.plan : undefined
  const sample = plan?.rows.slice(0, 20) ?? []
  const empty =
    !plan ||
    !Number.isSafeInteger(plan.rowCount) ||
    plan.rowCount <= 0 ||
    !sample.length ||
    !plan.columns.length
  const blocked = empty || Boolean(plan?.errors?.length)
  async function submit() {
    if (!plan || blocked || locked.current) return
    locked.current = true
    setSaving(true)
    setFailed(false)
    const signal = request.current?.signal
    try {
      await onImport(plan.payload)
    } catch {
      if (!signal?.aborted) {
        locked.current = false
        setSaving(false)
        setFailed(true)
      }
      return
    }
    if (!signal?.aborted) onOpenChange(false)
  }
  return (
    <FormDialog
      open
      onOpenChange={onOpenChange}
      size="xl"
      title={title}
      description={description}
      isPending={saving}
      pendingLabel={copy.importing}
      isSubmitDisabled={blocked}
      submitLabel={copy.confirm}
      onSubmit={() => void submit()}
      bodyClassName="grid-cols-1"
    >
      <FileDropzone
        accept={accept}
        maxBytes={maxBytes}
        description={accept}
        isDisabled={saving}
        onSelectStart={reset}
        onFiles={(files) => {
          if (files[0]) void read(files[0])
        }}
      />
      {stage.status === 'reading' && (
        <output>
          {copy.reading} {stage.name}
        </output>
      )}
      {stage.status === 'failed' && (
        <p role="alert" className="text-destructive">
          {copy.readError}
        </p>
      )}
      {stage.status === 'preview' && (
        <div className="grid min-w-0 gap-3">
          <p className="truncate font-medium" title={stage.name}>
            {stage.name}
          </p>
          {stage.plan.errors?.length ? (
            <div role="alert" className="text-destructive text-sm">
              <p>
                {copy.issues} ({stage.plan.errors.length})
              </p>
              <ul className="max-h-36 list-disc overflow-auto ps-5">
                {stage.plan.errors.slice(0, 100).map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          ) : empty ? (
            <p role="alert">{copy.empty}</p>
          ) : null}
          {!empty && (
            <>
              <output className="text-muted-foreground text-sm">
                {copy.rows} {stage.plan.rowCount} · {copy.sample} {sample.length}
              </output>
              <Table
                density="compact"
                aria-label={copy.preview}
                containerClassName="max-h-[36dvh] overflow-auto"
              >
                <TableHeader className="bg-background sticky top-0">
                  <TableRow>
                    {stage.plan.columns.map((column) => (
                      <TableHead key={column.id} scope="col">
                        {column.label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sample.map((row) => (
                    <TableRow key={row.id}>
                      {stage.plan.columns.map((column) => (
                        <TableCell key={column.id}>
                          {Object.hasOwn(row.cells, column.id)
                            ? (row.cells[column.id] ?? '—')
                            : '—'}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
          {failed && (
            <p role="alert" className="text-destructive">
              {labels.error}
            </p>
          )}
        </div>
      )}
    </FormDialog>
  )
}
