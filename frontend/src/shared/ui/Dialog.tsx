import { Dialog as Root } from '@kobalte/core/dialog'
import type { JSX } from '@solidjs/web'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from './cn'

const contentVariants = cva('fixed z-50', {
  variants: {
    variant: {
      default: [
        'top-1/2 left-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto',
        'rounded-xl border border-border bg-card p-6 text-card-foreground shadow-2xl',
      ],
      fullscreen: 'inset-0 overflow-hidden text-background outline-none dark:text-foreground',
    },
  },
  defaultVariants: { variant: 'default' },
})

interface DialogProps extends VariantProps<typeof contentVariants> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  contentClass?: string
  children: JSX.Element
}

export function Dialog(props: DialogProps) {
  const fullscreen = () => props.variant === 'fullscreen'
  return (
    <Root open={props.open} onOpenChange={(open) => props.onOpenChange(open)}>
      <Root.Portal>
        <Root.Overlay
          class={cn(
            'fixed inset-0 z-40',
            fullscreen()
              ? 'bg-foreground/80 dark:bg-background/80'
              : 'bg-foreground/55 dark:bg-background/55',
          )}
        />
        <Root.Content class={cn(contentVariants({ variant: props.variant }), props.contentClass)}>
          <Root.Title class={cn(fullscreen() ? 'sr-only' : 'text-base font-semibold')}>
            {props.title}
          </Root.Title>
          {props.description && (
            <Root.Description
              class={cn(fullscreen() ? 'sr-only' : 'mt-2 text-sm leading-6 text-muted-foreground')}
            >
              {props.description}
            </Root.Description>
          )}
          {props.children}
        </Root.Content>
      </Root.Portal>
    </Root>
  )
}
