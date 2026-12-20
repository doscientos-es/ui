import { useEffect, useRef } from 'react'

import { useUiLocale } from '../../../foundations/ui-messages/ui-messages'
import { Button } from '../../actions/button/button'

export type FieldIssue = { id: string; message: string }
/** Update attempt on failed submission, never on every keystroke. */
export function FormErrorSummary({
  issues,
  attempt,
  title,
}: {
  issues: readonly FieldIssue[]
  attempt?: number
  title?: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const last = useRef<number | undefined>(undefined)
  const { labels } = useUiLocale()
  function focus(id: string) {
    const node = root.current?.ownerDocument.getElementById(id)
    node?.focus()
    if (!node || node.ownerDocument.activeElement !== node) root.current?.focus()
  }
  useEffect(() => {
    if (attempt && attempt !== last.current && issues[0]) {
      last.current = attempt
      focus(issues[0].id)
    }
  }, [attempt, issues])
  if (!issues.length) return null
  return (
    <div
      ref={root}
      role="alert"
      tabIndex={-1}
      data-slot="form-errors"
      className="border-destructive text-destructive rounded-lg border p-3 text-sm"
    >
      <p className="font-medium">{title ?? labels.invalid}</p>
      <ul>
        {issues.map((issue) => (
          <li key={issue.id}>
            <Button
              type="button"
              className="h-auto text-left whitespace-normal"
              variant="link"
              onPress={() => focus(issue.id)}
            >
              {issue.message}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
