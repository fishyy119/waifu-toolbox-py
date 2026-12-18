import { createMemo, createSignal, createStore, For, onSettled } from 'solid-js'

import { LightboxGallery, type LightboxItem } from './LightboxGallery'

function pixels(value: number): string {
  return `${String(value)}px`
}

interface LayoutProps {
  items: LightboxItem[]
  columns: number
  onOpen: (index: number) => void
}

function Grid(props: LayoutProps) {
  return (
    <div
      class="grid gap-2"
      style={{ 'grid-template-columns': `repeat(${String(props.columns)}, minmax(0, 1fr))` }}
    >
      <For each={props.items} keyed={(item) => item.src}>
        {(item, index) => (
          <img
            src={item().src}
            alt={item().alt}
            class="aspect-square w-full cursor-zoom-in rounded-lg bg-muted object-cover"
            loading="lazy"
            decoding="async"
            onClick={() => props.onOpen(index())}
          />
        )}
      </For>
    </div>
  )
}

function masonryLayout(ratios: readonly number[], width: number, columns: number, gap = 8) {
  const heights = Array.from({ length: columns }, () => 0)
  const itemWidth = Math.max(1, (width - gap * (columns - 1)) / columns)
  const positions = ratios.map((ratio, index) => {
    // 第一排保持横向优先；之后每个 item 放进当前最短列。
    const column = index < columns ? index : heights.indexOf(Math.min(...heights))
    const top = heights[column] ?? 0
    // 图片未加载完成时不猜真实比例，但仍先占一个列宽正方形位置。
    const height = itemWidth * ratio
    heights[column] = top + height + gap
    return { x: column * (itemWidth + gap), y: top, width: itemWidth, height }
  })
  return { positions, height: Math.max(0, Math.max(...heights) - gap) }
}

function Masonry(props: LayoutProps) {
  let container!: HTMLDivElement
  const [width, setWidth] = createSignal(0)
  const [ratios, setRatios] = createStore<Record<string, number>>({})
  const layout = createMemo(() =>
    masonryLayout(
      props.items.map((item) => ratios[item.src] ?? 1),
      width(),
      props.columns,
    ),
  )

  onSettled(() => {
    // 列数、窗口宽度、侧栏开合都会改变列宽；列宽变化后需要重新计算坐标。
    const measure = () => setWidth(container.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    measure()
    return () => observer.disconnect()
  })

  function loaded(image: HTMLImageElement, src: string) {
    if (image.naturalWidth > 0) {
      const ratio = image.naturalHeight / image.naturalWidth
      setRatios((draft) => {
        draft[src] = ratio
      })
    }
  }

  return (
    <div ref={container} class="relative w-full" style={{ height: pixels(layout().height) }}>
      {/* 完全自绘，不用框架封装后的 img。 */}
      <For each={props.items} keyed={(item) => item.src}>
        {(item, index) => {
          const position = () => layout().positions[index()]
          return (
            <img
              src={item().src}
              alt={item().alt}
              class="absolute top-0 left-0 cursor-zoom-in rounded-lg bg-muted object-cover"
              decoding="async"
              style={{
                width: pixels(position()?.width ?? 1),
                height: pixels(position()?.height ?? 1),
                transform: `translate(${pixels(position()?.x ?? 0)}, ${pixels(position()?.y ?? 0)})`,
              }}
              onLoad={(event) => loaded(event.currentTarget, item().src)}
              onClick={() => props.onOpen(index())}
            />
          )
        }}
      </For>
    </div>
  )
}

export function ImageGallery(props: {
  items: LightboxItem[]
  columns: number
  mode: 'grid' | 'masonry'
}) {
  const columns = () => Math.max(1, Math.min(20, props.columns))
  return (
    <LightboxGallery items={props.items}>
      {(open) =>
        props.mode === 'grid' ? (
          <Grid items={props.items} columns={columns()} onOpen={open} />
        ) : (
          <Masonry items={props.items} columns={columns()} onOpen={open} />
        )
      }
    </LightboxGallery>
  )
}
