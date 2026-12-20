import type { Ref } from 'react'
import {
  TextArea as AriaTextArea,
  type TextAreaProps as AriaTextAreaProps,
} from 'react-aria-components'

import { textControlClassName } from '../../../foundations/text-control'
import { cn } from '../../../utils/cn'

/** Props for a multi-line text input. */
export type TextareaProps = Omit<AriaTextAreaProps, 'ref'> & {
  /** Native textarea ref, passed as a regular prop in React 19. */
  ref?: Ref<HTMLTextAreaElement>
}

/** Accessible multi-line input. `ref` is a regular prop in React 19. */
export function Textarea({ className, ref, ...props }: TextareaProps) {
  return (
    <AriaTextArea
      ref={ref}
      data-slot="textarea"
      className={cn(textControlClassName, 'min-h-24 resize-y py-2 leading-relaxed', className)}
      {...props}
    />
  )
}
