import {
  ArrowUpDown,
  ChevronRight,
  FolderOpen,
  FolderTree,
  Image,
  Layers,
  LayoutGrid,
  ListChecks,
  Menu,
  Search,
  Settings,
} from '@lucide/solid'
import { useLocation } from '@solidjs/router'
import type { JSX } from '@solidjs/web'
import { type Accessor, createContext, createSignal, For, onCleanup, Show } from 'solid-js'

import { StatePanel } from '@/shared/components/StatePanel'
import { tasksStore } from '@/stores/tasks'
import { Button } from '@ui/Button'
import { cn } from '@ui/cn'
import { Progress } from '@ui/Progress'

export const LayoutContext = createContext<{
  sidebar: Accessor<HTMLDivElement | undefined>
  topbar: Accessor<HTMLDivElement | undefined>
  closeOnMobile: () => void
}>()

const navigation = [
  { href: '/', label: '仓库管理', icon: FolderOpen },
  { href: '/classify', label: '图片分类', icon: Layers },
  { href: '/sort', label: '图片排序', icon: ArrowUpDown },
  { href: '/convert', label: '格式转换', icon: Image },
  { href: '/search', label: '相似搜索', icon: Search },
  { href: '/tasks', label: '任务队列', icon: ListChecks },
  { href: '/settings', label: '设置', icon: Settings },
]

function TaskSummary(props: { onClick: () => void }) {
  return (
    <a
      href="/tasks"
      onClick={() => props.onClick()}
      class="mt-auto shrink-0 rounded-xl border bg-background p-3.5 transition-colors hover:bg-muted/60"
    >
      <div class="mb-2 flex items-center gap-2 font-medium">
        <span
          class={cn('size-1.5 rounded-full', tasksStore.connected() ? 'bg-secondary' : 'bg-accent')}
        />
        {tasksStore.activeCount()
          ? `${String(tasksStore.activeCount())} 项任务进行中`
          : '任务队列空闲'}
        <ChevronRight class="ml-auto" size={13} />
      </div>
      <p class="truncate text-muted-foreground">
        {tasksStore.running()?.name ??
          (tasksStore.connected() ? '准备好整理下一组图片' : '正在连接服务…')}
      </p>
      <Show when={tasksStore.running()}>
        {(task) => <Progress value={task().progress} size="small" class="mt-3" />}
      </Show>
    </a>
  )
}

export function AppLayout(props: { children?: JSX.Element }) {
  const location = useLocation()
  const desktop = window.matchMedia('(min-width: 64rem)')
  const [open, setOpen] = createSignal(desktop.matches)
  const [sidebar, setSidebar] = createSignal<HTMLDivElement>()
  const [topbar, setTopbar] = createSignal<HTMLDivElement>()
  const isRepository = () => location.pathname.startsWith('/repo/')
  const [showTree, setShowTree] = createSignal(isRepository)
  const active = (href: string) => location.pathname === href || (href === '/' && isRepository())

  function closeOnMobile(): void {
    if (!desktop.matches) setOpen(false)
  }

  function togglePanel(): void {
    setShowTree((tree) => !tree)
    setOpen(true)
  }

  const resize = () => setOpen(desktop.matches)
  desktop.addEventListener('change', resize)
  onCleanup(() => desktop.removeEventListener('change', resize))

  return (
    <div class="min-h-dvh">
      <header class="sticky top-0 z-40 flex h-16 items-center gap-1 border-b bg-card/95 px-4 text-card-foreground backdrop-blur">
        {!open() && (
          <Button variant="ghost" size="iconSmall" title="展开侧栏" onClick={() => setOpen(true)}>
            <Menu size={19} />
          </Button>
        )}
        {isRepository() && (
          <Button
            variant="ghost"
            size="iconSmall"
            title={showTree() ? '切换到页面导航' : '切换到目录树'}
            onClick={togglePanel}
          >
            {showTree() ? <LayoutGrid size={19} /> : <FolderTree size={19} />}
          </Button>
        )}
        <a href="/" class="ml-2 text-base font-semibold tracking-tight" onClick={closeOnMobile}>
          Waifu Toolbox
        </a>
        <div ref={setTopbar} class="ml-auto flex items-center gap-2" />
      </header>
      {open() && (
        <div
          class="fixed inset-x-0 top-16 bottom-0 z-20 bg-foreground/45 lg:hidden dark:bg-background/45"
          onClick={closeOnMobile}
        />
      )}
      <aside
        hidden={!open()}
        class="fixed top-16 bottom-0 left-0 z-30 flex w-60 max-w-full flex-col gap-4 border-r bg-card p-3 text-card-foreground"
      >
        <div ref={setSidebar} hidden={!showTree()} class="min-h-0 flex-1 overflow-y-auto" />
        <nav hidden={showTree()} class="min-h-0 flex-1 space-y-1 overflow-y-auto">
          <For each={navigation}>
            {(item) => (
              <>
                {item.href === '/tasks' && <hr class="my-3" />}
                <a
                  href={item.href}
                  class={cn(
                    'flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium transition-colors',
                    active(item.href)
                      ? 'bg-accent/15 text-foreground'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                  onClick={closeOnMobile}
                >
                  <item.icon size={18} />
                  <span class="flex-1">{item.label}</span>
                  {item.href === '/tasks' && tasksStore.activeCount() > 0 && (
                    <span class="rounded-md bg-primary/10 px-1.5 py-0.5 tabular-nums">
                      {tasksStore.activeCount()}
                    </span>
                  )}
                </a>
              </>
            )}
          </For>
        </nav>
        <TaskSummary onClick={closeOnMobile} />
      </aside>
      <div class="lg:pl-60">
        <main class="p-5 sm:p-8">
          <LayoutContext value={{ sidebar, topbar, closeOnMobile }}>
            <StatePanel>{props.children}</StatePanel>
          </LayoutContext>
        </main>
      </div>
    </div>
  )
}
