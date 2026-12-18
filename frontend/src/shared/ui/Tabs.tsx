import { Tabs as Root } from '@kobalte/core/tabs'
import type { JSX } from '@solidjs/web'

import { cn } from './cn'

interface TabsPartProps {
  class?: string
  children: JSX.Element
}

interface TabsProps extends TabsPartProps {
  value: string
  onValueChange: (value: string) => void
}

export function Tabs(props: TabsProps) {
  return (
    <Root value={props.value} onChange={props.onValueChange} class={cn('space-y-5', props.class)}>
      {props.children}
    </Root>
  )
}

export function TabsList(props: TabsPartProps) {
  return <Root.List class={cn('flex gap-6 border-b', props.class)}>{props.children}</Root.List>
}

export function TabsTrigger(props: TabsPartProps & { value: string; disabled?: boolean }) {
  return (
    <Root.Trigger
      type="button"
      value={props.value}
      disabled={props.disabled ?? false}
      class={cn(
        '-mb-px inline-flex min-h-11 cursor-pointer items-center justify-center border-b-2 border-transparent px-1',
        'font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground',
        'focus-visible:rounded-sm focus-visible:outline-2 data-disabled:pointer-events-none data-disabled:opacity-50',
        'data-selected:border-primary data-selected:text-foreground',
        props.class,
      )}
    >
      {props.children}
    </Root.Trigger>
  )
}

export function TabsContent(props: TabsPartProps & { value: string }) {
  return (
    <Root.Content
      value={props.value}
      class={cn('focus-visible:outline-2 focus-visible:outline-ring', props.class)}
    >
      {props.children}
    </Root.Content>
  )
}
