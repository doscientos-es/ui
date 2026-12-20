import { Checkbox, type CheckboxProps } from '../../components/forms/checkbox/checkbox'
import { useUiLocale } from '../../foundations/ui-messages/ui-messages'
export function SelectionCheckbox({ page, ...props }: CheckboxProps & { page?: boolean }) {
  const { labels } = useUiLocale()
  return (
    <Checkbox
      {...props}
      aria-label={props['aria-label'] ?? (page ? labels.selectPage : labels.selectRow)}
    />
  )
}
