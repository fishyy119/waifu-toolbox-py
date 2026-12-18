import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from './cn'

const progressVariants = cva('overflow-hidden rounded-full bg-muted', {
  variants: {
    size: {
      default: 'h-2',
      small: 'h-1.5',
    },
  },
  defaultVariants: { size: 'default' },
})

interface ProgressProps extends VariantProps<typeof progressVariants> {
  value: number
  class?: string
}

export function progressPercent(value: number): number {
  return Math.max(0, Math.min(100, value * 100))
}

export function Progress(props: ProgressProps) {
  return (
    <div class={cn(progressVariants({ size: props.size }), props.class)}>
      <div
        class="h-full rounded-full bg-primary transition-all"
        style={{ width: `${String(progressPercent(props.value))}%` }}
      />
    </div>
  )
}
