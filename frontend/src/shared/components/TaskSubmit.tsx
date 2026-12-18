import { Play } from '@lucide/solid'
import type { JSX } from '@solidjs/web'

import { Button } from '@ui/Button'

interface TaskSubmitProps {
  busy: boolean
  error: string | undefined
  disabled: boolean
  children: JSX.Element
}

export function TaskSubmit(props: TaskSubmitProps) {
  return (
    <>
      {props.error && <p class="text-destructive">{props.error}</p>}
      <div class="border-t pt-5">
        <Button type="submit" disabled={props.busy || props.disabled}>
          <Play size={16} />
          {props.busy ? '提交中…' : props.children}
        </Button>
      </div>
    </>
  )
}
