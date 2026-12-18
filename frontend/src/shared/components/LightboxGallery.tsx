import type { JSX } from '@solidjs/web'
import { createEffect, createSignal, Show } from 'solid-js'

import { Dialog } from '@ui/Dialog'

export interface LightboxItem {
  src: string
  alt: string
}

const WHEEL_NAVIGATION_THRESHOLD_PX = 40

function normalizedWheelDelta(event: WheelEvent): number {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * 16
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * window.innerHeight
  return event.deltaY
}

interface LightboxProps {
  items: readonly LightboxItem[]
  children: (open: (index: number) => void) => JSX.Element
}

export function LightboxGallery(props: LightboxProps) {
  const [index, setIndex] = createSignal<number | null>(null)
  const currentItem = () => props.items[index() ?? -1]
  let wheelDelta = 0

  function close() {
    setIndex(null)
    wheelDelta = 0
  }

  function open(position: number) {
    if (props.items[position]) setIndex(position)
  }

  createEffect(
    () => props.items,
    (items) => {
      if (!items.length) close()
      else setIndex((current) => (current === null ? null : 0))
    },
    { defer: true },
  )

  function handleWheel(event: WheelEvent) {
    const position = index()
    if (position === null || props.items.length <= 1 || event.deltaY === 0) return
    event.preventDefault()
    const delta = normalizedWheelDelta(event)
    if (Math.sign(delta) !== Math.sign(wheelDelta)) wheelDelta = 0
    wheelDelta += delta
    if (Math.abs(wheelDelta) < WHEEL_NAVIGATION_THRESHOLD_PX) return
    open(position + Math.sign(wheelDelta))
    wheelDelta = 0
  }

  return (
    <>
      {props.children(open)}
      <Dialog
        variant="fullscreen"
        title="作品预览"
        description="全屏查看当前作品"
        open={index() !== null}
        onOpenChange={(value) => {
          if (!value) close()
        }}
      >
        <div
          class="relative flex size-full items-center justify-center p-4 sm:p-8"
          onClick={(event) => {
            if (event.currentTarget === event.target) close()
          }}
          onWheel={handleWheel}
        >
          <Show when={currentItem()}>
            {(item) => (
              <img
                class="block h-auto max-h-full w-auto max-w-full object-contain"
                src={item().src}
                alt={item().alt}
                decoding="async"
                draggable="false"
              />
            )}
          </Show>
          <output class="absolute top-4 left-4 rounded-full bg-foreground/65 px-3 py-1 text-sm text-background tabular-nums sm:top-6 sm:left-6 dark:bg-background/65 dark:text-foreground">
            {(index() ?? 0) + 1} / {props.items.length}
          </output>
        </div>
      </Dialog>
    </>
  )
}
