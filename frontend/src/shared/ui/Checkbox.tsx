import { Check } from '@lucide/solid'
import type { JSX } from '@solidjs/web'

import { cn } from './cn'

interface CheckboxProps {
  children: JSX.Element
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

export function Checkbox(props: CheckboxProps) {
  return (
    <label class="flex items-center gap-2">
      <span class="relative inline-grid size-5 shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={props.checked}
          disabled={props.disabled}
          class={cn(
            'peer size-5 cursor-pointer appearance-none rounded-md border border-input bg-background shadow-sm',
            'checked:border-primary checked:bg-primary disabled:cursor-not-allowed disabled:opacity-50',
          )}
          onChange={(event) => props.onChange(event.currentTarget.checked)}
        />
        <Check
          size={13}
          strokeWidth={3}
          class="pointer-events-none absolute hidden text-primary-foreground peer-checked:block"
        />
      </span>
      {props.children}
    </label>
  )
}
