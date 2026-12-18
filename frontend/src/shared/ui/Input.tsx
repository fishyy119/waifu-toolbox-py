import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'

import { cn } from './cn'

function BaseInput(props: JSX.IntrinsicElements['input']) {
  const rest = omit(props, 'class')
  return (
    <input
      {...rest}
      class={cn(
        'min-h-10 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground',
        'disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )}
    />
  )
}

type InputProps = Omit<JSX.IntrinsicElements['input'], 'onInput' | 'value'> & {
  value: string
  onValueChange: (value: string) => void
}

export function Input(props: InputProps) {
  const rest = omit(props, 'onValueChange')
  return <BaseInput {...rest} onInput={(event) => props.onValueChange(event.currentTarget.value)} />
}

interface NumberInputProps {
  value: number
  onValueChange: (value: number) => void
  min: number
  max: number
  step?: number
  disabled?: boolean
}

export function NumberInput(props: NumberInputProps) {
  function commit(input: HTMLInputElement) {
    const value = input.valueAsNumber
    if (!input.validity.valid || !Number.isFinite(value)) {
      input.value = String(props.value)
      return
    }
    input.value = String(value)
    if (value !== props.value) props.onValueChange(value)
  }
  return (
    <BaseInput
      type="number"
      value={props.value}
      min={props.min}
      max={props.max}
      step={props.step ?? 1}
      disabled={props.disabled}
      onBlur={(event) => commit(event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          event.currentTarget.blur()
        }
      }}
    />
  )
}
