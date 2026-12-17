import { Checkbox, type CheckboxProps } from '../checkbox/checkbox'
import { useUiLocale } from '../ui-messages/ui-messages'
export function SelectionCheckbox({ page, ...props }: CheckboxProps & { page?: boolean }) {
  const { labels } = useUiLocale()
  return (
    <Checkbox
      {...props}
      aria-label={props['aria-label'] ?? (page ? labels.selectPage : labels.selectRow)}
    />
  )
}
