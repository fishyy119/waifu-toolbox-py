import type { JSX } from '@solidjs/web'

import { cn } from './cn'

interface CardProps {
  class?: string
  children: JSX.Element
}

export function Card(props: CardProps) {
  return (
    <div class={cn('rounded-xl border border-border bg-card text-card-foreground', props.class)}>
      {props.children}
    </div>
  )
}
