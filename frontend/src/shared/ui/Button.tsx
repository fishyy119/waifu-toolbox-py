import type { JSX } from '@solidjs/web'
import { cva, type VariantProps } from 'class-variance-authority'
import { omit } from 'solid-js'

import { cn } from './cn'

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center text-sm font-medium whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'border border-input bg-background hover:bg-muted/60',
        danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        ghost: 'hover:bg-muted/60',
        blank: 'underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-10 gap-2 rounded-xl px-3.5',
        small: 'min-h-8 gap-1.5 rounded-lg px-3',
        icon: 'size-10 rounded-xl',
        iconSmall: 'size-8 rounded-lg',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
)

type ButtonProps = JSX.IntrinsicElements['button'] & VariantProps<typeof buttonVariants>

export type TriggerButtonProps = Pick<
  ButtonProps,
  'variant' | 'size' | 'class' | 'title' | 'children'
> & {
  disabled?: boolean
}

export function Button(props: ButtonProps) {
  const rest = omit(props, 'variant', 'size', 'class', 'type')
  return (
    <button
      {...rest}
      type={props.type ?? 'button'}
      class={cn(
        buttonVariants({
          variant: props.variant,
          // 纯文字按钮不应用固定尺寸和内边距。
          size: props.variant === 'blank' ? null : props.size,
        }),
        props.class,
      )}
    />
  )
}
