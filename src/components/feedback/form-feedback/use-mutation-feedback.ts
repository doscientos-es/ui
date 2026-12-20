import { useUiLocale } from '../../../foundations/ui-messages/ui-messages'
import { useAsyncAction } from '../../../hooks/use-async-action'
import { useFormFeedback } from './use-form-feedback'

export function useMutationFeedback<A extends unknown[], R>({
  action,
  loading,
  success,
  error,
  successResetMs,
}: {
  action: (...args: A) => Promise<R>
  loading?: string
  success?: string
  error?: string
  successResetMs?: number
}) {
  const { labels } = useUiLocale()
  const feedback = useFormFeedback({ successResetMs })
  const task = useAsyncAction(async (...args: A) => {
    feedback.setPending()
    try {
      const result = await action(...args)
      feedback.setSuccess(success ?? labels.saved)
      return result
    } catch (cause) {
      feedback.setError(error ?? labels.error)
      throw cause
    }
  })
  return {
    ...task,
    feedback: { state: feedback.state, pendingLabel: loading ?? labels.saving },
    reset: () => {
      if (!task.isPending) {
        task.reset()
        feedback.reset()
      }
    },
  }
}
