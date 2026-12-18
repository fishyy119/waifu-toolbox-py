import type { JSX } from '@solidjs/web'

import { cn } from '@ui/cn'

export function Field(props: {
  label: string
  hint?: string
  class?: string
  children: JSX.Element
}) {
  return (
    <label class={cn('grid min-w-0 content-start gap-2', props.class)}>
      <span class="font-medium wrap-anywhere">{props.label}</span>
      {props.children}
      {props.hint && <span class="text-muted-foreground">{props.hint}</span>}
    </label>
  )
}
