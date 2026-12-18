import { Popover as Root, type PopoverRootProps } from '@kobalte/core/popover'
import type { JSX } from '@solidjs/web'

import { Button, type TriggerButtonProps } from './Button'
import { cn } from './cn'

export function Popover(props: PopoverRootProps) {
  return <Root gutter={6} modal={false} {...props} />
}

export function PopoverTrigger(props: TriggerButtonProps) {
  return <Root.Trigger as={Button} {...props} />
}

interface PopoverContentProps {
  title: string
  children: JSX.Element
  class?: string
  onOpenAutoFocus?: (event: Event) => void
}

export function PopoverContent(props: PopoverContentProps) {
  return (
    <Root.Portal>
      <Root.Content
        data-app-floating-content
        onOpenAutoFocus={(event) => props.onOpenAutoFocus?.(event)}
        class={cn(
          'z-50 max-h-(--kb-popper-content-available-height) w-72 max-w-[calc(100vw-2rem)] overflow-y-auto p-4',
          'origin-(--kb-popover-content-transform-origin) rounded-xl border bg-popover text-popover-foreground shadow-xl outline-none',
          props.class,
        )}
      >
        <Root.Title class="sr-only">{props.title}</Root.Title>
        {props.children}
      </Root.Content>
    </Root.Portal>
  )
}
