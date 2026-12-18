import { Select as Root } from '@kobalte/core/select'
import { Check, ChevronDown } from '@lucide/solid'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from './cn'

const triggerVariants = cva(
  'flex w-full cursor-pointer items-center justify-between rounded-xl border border-input bg-background text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      size: {
        default: 'min-h-10 min-w-40 gap-3 px-3 py-2',
        small: 'min-h-8 min-w-24 gap-2 rounded-lg px-3 py-1',
      },
    },
    defaultVariants: { size: 'default' },
  },
)

export interface SelectOption<T extends string = string> {
  value: T
  label: string
  disabled?: boolean
}

interface SelectProps<T extends string> extends VariantProps<typeof triggerVariants> {
  value: T
  onValueChange: (value: T) => void
  options: SelectOption<T>[]
  placeholder?: string
  disabled?: boolean
  class?: string
}

export function Select<T extends string>(props: SelectProps<T>) {
  return (
    <Root<SelectOption<T>>
      class="min-w-0"
      options={props.options}
      value={props.options.find((option) => option.value === props.value) ?? null}
      onChange={(item) => {
        if (item) props.onValueChange(item.value)
      }}
      optionValue="value"
      optionTextValue="label"
      optionDisabled="disabled"
      disabled={props.disabled ?? false}
      placeholder={props.placeholder ?? '请选择'}
      gutter={4}
      sameWidth
      itemComponent={(item) => (
        <Root.Item
          item={item.item}
          class={cn(
            'relative flex min-h-9 cursor-pointer items-center rounded-lg py-1.5 pr-8 pl-3 text-sm wrap-anywhere outline-none',
            'data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted/60 data-highlighted:text-foreground',
          )}
        >
          <Root.ItemLabel>{item.item.rawValue.label}</Root.ItemLabel>
          <Root.ItemIndicator class="absolute right-2 inline-flex items-center text-primary">
            <Check size={15} strokeWidth={2.5} />
          </Root.ItemIndicator>
        </Root.Item>
      )}
    >
      <Root.Trigger class={cn(triggerVariants({ size: props.size }), props.class)}>
        <Root.Value<SelectOption<T>> class="truncate">
          {(state) => state.selectedOption().label}
        </Root.Value>
        <ChevronDown class="shrink-0 text-muted-foreground" size={16} />
      </Root.Trigger>
      <Root.Portal>
        <Root.Content
          data-app-floating-content
          class={cn(
            'z-50 min-w-28 origin-(--kb-select-content-transform-origin) overflow-hidden p-1',
            'rounded-xl border border-border bg-popover text-popover-foreground shadow-xl',
          )}
        >
          <Root.Listbox class="max-h-72 overflow-y-auto outline-none" />
        </Root.Content>
      </Root.Portal>
    </Root>
  )
}
