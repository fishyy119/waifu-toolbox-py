import { DropdownMenu as Root, type DropdownMenuRootProps } from '@kobalte/core/dropdown-menu'
import type { JSX } from '@solidjs/web'
import { cva, type VariantProps } from 'class-variance-authority'

import { Button, type TriggerButtonProps } from './Button'
import { cn } from './cn'

export function DropdownMenu(props: DropdownMenuRootProps) {
  return <Root gutter={6} {...props} />
}

export function DropdownMenuTrigger(props: TriggerButtonProps) {
  return <Root.Trigger as={Button} {...props} />
}

interface DropdownMenuContentProps {
  onCloseAutoFocus?: (event: Event) => void
  children: JSX.Element
}

export function DropdownMenuContent(props: DropdownMenuContentProps) {
  return (
    <Root.Portal>
      <Root.Content
        data-app-floating-content
        onCloseAutoFocus={(event) => props.onCloseAutoFocus?.(event)}
        class={cn(
          'z-50 max-h-(--kb-popper-content-available-height) max-w-[calc(100vw-2rem)] min-w-44 overflow-y-auto p-1',
          'origin-(--kb-menu-content-transform-origin) rounded-xl border bg-popover text-popover-foreground shadow-xl outline-none',
        )}
      >
        {props.children}
      </Root.Content>
    </Root.Portal>
  )
}

const itemVariants = cva(
  'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 outline-none',
  {
    variants: {
      variant: {
        default: 'data-highlighted:bg-muted/60',
        danger: 'text-destructive data-highlighted:bg-destructive/10',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

interface DropdownMenuItemProps extends VariantProps<typeof itemVariants> {
  children: JSX.Element
  title?: string
  onSelect: () => void
}

export function DropdownMenuItem(props: DropdownMenuItemProps) {
  return (
    <Root.Item
      class={cn(itemVariants({ variant: props.variant }))}
      title={props.title}
      onSelect={props.onSelect}
    >
      {props.children}
    </Root.Item>
  )
}
