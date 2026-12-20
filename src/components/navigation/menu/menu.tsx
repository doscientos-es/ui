'use client'

import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger as AriaMenuTrigger,
  Popover,
  composeRenderProps,
  type MenuItemProps,
  type MenuProps,
} from 'react-aria-components'

import { actionRipple, useActionRipple } from '../../../foundations/action-ripple'
import { floatingSurfaceClassName } from '../../../foundations/floating-surface'
import { cn } from '../../../utils/cn'

/** @deprecated Use `DropdownMenu` from `@doscientos/ui/dropdown-menu`. */
export const MenuTrigger = AriaMenuTrigger

/** @deprecated Use `DropdownMenuContent` from `@doscientos/ui/dropdown-menu`. */
export function MenuContent({ className, ...props }: React.ComponentProps<typeof Popover>) {
  return (
    <Popover
      data-slot="menu-content"
      className={cn(
        floatingSurfaceClassName,
        'min-w-40 overflow-hidden rounded-xl border border-border bg-background p-1.5 text-foreground',
        className,
      )}
      {...props}
    />
  )
}

/** Accessible collection of actions or options within a {@link MenuTrigger}. */
export function Menu<T extends object>({ className, ...props }: MenuProps<T>) {
  return <AriaMenu data-slot="menu" className={cn('outline-none', className)} {...props} />
}

export function MenuItem<T extends object>({
  className,
  children,
  onPress,
  ...props
}: MenuItemProps<T>) {
  const { ripple, triggerRipple } = useActionRipple()

  return (
    <AriaMenuItem
      data-slot="menu-item"
      className={cn(
        'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-focused:bg-muted data-disabled:pointer-events-none data-disabled:opacity-50',
        actionRipple(),
        className,
      )}
      onPress={(event) => {
        onPress?.(event)
        triggerRipple(event)
      }}
      {...props}
    >
      {composeRenderProps(children, (value) => (
        <>
          {value}
          {ripple}
        </>
      ))}
    </AriaMenuItem>
  )
}
