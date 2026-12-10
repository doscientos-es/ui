import { Check, Minus } from "lucide-react";
import {
  CheckboxButton as AriaCheckboxButton,
  type CheckboxButtonProps as AriaCheckboxButtonProps,
  CheckboxField as AriaCheckboxField,
  type CheckboxFieldProps as AriaCheckboxFieldProps,
} from "react-aria-components";

import { cn } from "../../lib/cn";

/** Props for an accessible boolean form control. */
export type CheckboxProps = Omit<AriaCheckboxFieldProps, "className" | "children"> & {
  className?: string;
  children?: AriaCheckboxButtonProps["children"];
};

/** Checkbox that supports controlled and uncontrolled selection. */
export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <AriaCheckboxField data-slot="checkbox" {...props}>
      <AriaCheckboxButton
        className={cn(
          "group text-foreground inline-flex items-center gap-2 text-sm data-disabled:cursor-not-allowed data-disabled:opacity-50",
          className,
        )}
      >
        {(state) => (
          <>
            <span
              aria-hidden="true"
              data-slot="checkbox-control"
              className={cn(
                "border-input bg-background text-primary-foreground group-data-selected:border-primary group-data-selected:bg-primary group-data-focus-visible:ring-ring grid size-4 place-items-center rounded border transition-colors group-data-focus-visible:ring-3 motion-reduce:transition-none",
                state.isIndeterminate && "border-primary bg-primary",
              )}
            >
              <Minus
                data-slot="checkbox-indeterminate"
                className={cn(
                  "col-start-1 row-start-1 size-3 transition-opacity motion-reduce:transition-none",
                  state.isIndeterminate ? "opacity-100" : "opacity-0",
                )}
              />
              <Check
                data-slot="checkbox-check"
                className={cn(
                  "col-start-1 row-start-1 size-3 transition-opacity motion-reduce:transition-none",
                  state.isSelected && !state.isIndeterminate ? "opacity-100" : "opacity-0",
                )}
              />
            </span>
            {typeof children === "function" ? children(state) : children}
          </>
        )}
      </AriaCheckboxButton>
    </AriaCheckboxField>
  );
}
