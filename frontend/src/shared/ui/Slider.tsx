import { Slider as Root } from '@kobalte/core/slider'

import { cn } from './cn'

interface SliderProps {
  value: number
  onValueChange: (value: number) => void
  min: number
  max: number
  step?: number
  disabled?: boolean
  class?: string
}

export function Slider(props: SliderProps) {
  return (
    <Root
      class={props.class}
      value={[props.value]}
      minValue={props.min}
      maxValue={props.max}
      step={props.step ?? 1}
      disabled={props.disabled ?? false}
      onChange={([value]) => {
        if (value !== undefined) props.onValueChange(value)
      }}
    >
      <Root.Track class="relative mx-2 flex h-5 cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed data-disabled:opacity-50">
        <span class="h-1.5 w-full rounded-full bg-muted" />
        <Root.Fill class="absolute h-1.5 rounded-full bg-primary" />
        <Root.Thumb
          class={cn(
            'size-4 cursor-grab rounded-full border-2 border-primary bg-background shadow-sm',
            'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing data-disabled:cursor-not-allowed',
          )}
        />
      </Root.Track>
    </Root>
  )
}
