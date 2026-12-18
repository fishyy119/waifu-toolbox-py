import {
  createTreeCollection,
  type TreeNodeEntry,
} from '@kobalte/core/primitives/create-tree-collection'
import { ChevronRight } from '@lucide/solid'
import type { JSX } from '@solidjs/web'
import { cva } from 'class-variance-authority'
import { createMemo, createSignal, For, Repeat } from 'solid-js'

import { Button } from './Button'
import { cn } from './cn'

const treeItemVariants = cva('group w-full min-w-min justify-start gap-0 pr-2.5 pl-1 text-left', {
  variants: {
    selected: {
      true: 'bg-accent/15 text-foreground hover:bg-accent/15',
      false: 'hover:bg-muted/60',
    },
  },
})

interface TreeOptions<T> {
  root: T
  getValue: (node: T) => string
  isSelectable?: (node: T) => boolean
}

export function createTree<T>(options: TreeOptions<T>) {
  const collection = createTreeCollection({ rootNode: options.root, nodeToValue: options.getValue })
  const isSelectable = options.isSelectable ?? (() => true)

  function resolveValue(preferred?: string): string | undefined {
    if (preferred) {
      const node = collection.getNode(preferred)
      if (node !== undefined && isSelectable(node)) return preferred
    }
    return collection.flatten().find(({ node }) => isSelectable(node))?.value
  }

  return {
    size: collection.size,
    isSelectable,
    resolveValue,
    ancestors: (value: string) => collection.getValuePath(value).slice(0, -1),
    isBranch: (value: string) => collection.getEntry(value)?.isBranch ?? false,
    visibleEntries: (expanded: ReadonlySet<string>) =>
      collection.getVisibleValues(expanded).flatMap((value) => collection.getEntry(value) ?? []),
  }
}

export type TreeModel<T> = ReturnType<typeof createTree<T>>

interface TreeViewProps<T> {
  tree: TreeModel<T>
  value: string
  onValueChange: (value: string) => void
  children: (node: T, expanded: boolean) => JSX.Element
  class?: string
}

export function TreeView<T>(props: TreeViewProps<T>): JSX.Element {
  let container!: HTMLDivElement
  const [expanded, setExpanded] = createSignal<Set<string>>((previous) => {
    const tree = props.tree
    // 恢复选中项时只展开其祖先，保留其他分支的展开状态。
    const next = new Set(tree.ancestors(props.value))
    for (const value of previous ?? []) {
      if (tree.isBranch(value)) next.add(value)
    }
    return next
  })
  const visible = createMemo(() => props.tree.visibleEntries(expanded()))
  // 各行共用同一缩进，深层树为节点内容留出空间。
  const indent = createMemo(() => {
    const levels = visible().reduce((max, entry) => Math.max(max, entry.level - 1), 1)
    return `clamp(0.5rem, 36% / ${String(levels)}, 1.5rem)`
  })
  const [focused, setFocused] = createSignal(() => props.value)
  const tabStop = createMemo(
    () => visible().find((entry) => entry.value === focused())?.value ?? visible()[0]?.value,
  )

  function toggle(value: string): void {
    const next = new Set(expanded())
    if (next.has(value)) next.delete(value)
    else next.add(value)
    setExpanded(next)
  }

  function handleKeyDown(event: KeyboardEvent, entry: TreeNodeEntry<T>, index: number): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    let target = index
    switch (event.key) {
      case 'ArrowUp':
        target--
        break
      case 'ArrowDown':
        target++
        break
      case 'Home':
        target = 0
        break
      case 'End':
        target = visible().length - 1
        break
      case 'ArrowRight':
        if (expanded().has(entry.value)) target++
        else if (entry.isBranch) toggle(entry.value)
        break
      case 'ArrowLeft':
        if (expanded().has(entry.value)) toggle(entry.value)
        else target = visible().findIndex((item) => item.value === entry.parentValue)
        break
      default:
        return
    }
    event.preventDefault()
    const row = container.children[target]
    if (row instanceof HTMLElement && target !== index) row.focus()
  }

  return (
    <div role="tree" ref={container} class={cn('grid', props.class)}>
      <For each={visible()} keyed={(entry) => entry.value}>
        {(entry, index) => {
          const selectable = () => props.tree.isSelectable(entry().node)
          const selected = () => selectable() && props.value === entry().value
          const open = createMemo(() => expanded().has(entry().value))
          return (
            <Button
              role="treeitem"
              variant="ghost"
              size="small"
              class={cn(treeItemVariants({ selected: selected() }))}
              tabindex={tabStop() === entry().value ? 0 : -1}
              aria-selected={selectable() ? (selected() ? 'true' : 'false') : undefined}
              aria-expanded={entry().isBranch ? (open() ? 'true' : 'false') : undefined}
              aria-level={entry().level}
              aria-posinset={entry().index + 1}
              aria-setsize={entry().setSize}
              onFocus={() => setFocused(entry().value)}
              onKeyDown={(event) => handleKeyDown(event, entry(), index())}
              onClick={() => {
                if (selectable()) props.onValueChange(entry().value)
                else if (entry().isBranch) toggle(entry().value)
              }}
            >
              <Repeat count={entry().level - 1}>
                {() => (
                  <span
                    class="pointer-events-none relative left-3 shrink-0 self-stretch border-l"
                    style={{ width: indent() }}
                  />
                )}
              </Repeat>
              {entry().isBranch ? (
                <span
                  class="mr-1 grid w-6 shrink-0 place-items-center self-stretch text-muted-foreground hover:text-foreground"
                  onClick={(event) => {
                    event.stopPropagation()
                    toggle(entry().value)
                  }}
                >
                  <ChevronRight
                    size={14}
                    class={cn('transition-transform', open() && 'rotate-90')}
                  />
                </span>
              ) : (
                <span class="mr-1 w-6 shrink-0" />
              )}
              {props.children(entry().node, open())}
            </Button>
          )
        }}
      </For>
    </div>
  )
}
