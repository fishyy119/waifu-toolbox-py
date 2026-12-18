import { LoaderCircle } from '@lucide/solid'
import type { JSX } from '@solidjs/web'
import { Errored, Loading } from 'solid-js'

import { errorMessage } from '@/shared/api/http'
import { Button } from '@ui/Button'

interface StatePanelProps {
  empty?: boolean
  emptyText?: string
  onRetry?: () => void
  children: JSX.Element
}

function LoadingPanel() {
  return (
    <div class="flex min-h-40 items-center justify-center gap-3 text-sm text-muted-foreground">
      <LoaderCircle class="animate-spin" size={18} />
      加载中…
    </div>
  )
}

export function EmptyPanel(props: { children: JSX.Element }) {
  return (
    <div class="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
      {props.children}
    </div>
  )
}

export function StatePanel(props: StatePanelProps) {
  return (
    <Errored
      fallback={(error, reset) => (
        <div class="grid justify-items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-5">
          <p class="text-sm text-destructive">{errorMessage(error())}</p>
          <Button
            size="small"
            variant="secondary"
            onClick={() => {
              props.onRetry?.()
              reset()
            }}
          >
            重新加载
          </Button>
        </div>
      )}
    >
      <Loading fallback={<LoadingPanel />}>
        {props.empty ? <EmptyPanel>{props.emptyText ?? '暂无数据'}</EmptyPanel> : props.children}
      </Loading>
    </Errored>
  )
}
