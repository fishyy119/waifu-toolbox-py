import { FolderOpen, Plus, RefreshCw } from '@lucide/solid'
import { createMemo, createSignal, For } from 'solid-js'

import { useRepositories } from '@/shared/api/queries'
import type { RepoInfo } from '@/shared/api/types'
import { FeatureBadges } from '@/shared/components/FeatureBadges'
import { StatePanel } from '@/shared/components/StatePanel'
import { tasksStore } from '@/stores/tasks'
import { Button } from '@ui/Button'
import { Card } from '@ui/Card'

import { CreateRepositoryDialog } from './CreateRepositoryDialog'

function EmptyRepositories(props: { onCreate: () => void }) {
  return (
    <Card class="grid justify-items-center gap-4 border-dashed px-6 py-16">
      <FolderOpen size={36} class="text-muted-foreground" />
      <div class="text-center">
        <h2 class="text-base font-semibold">从第一个图片仓库开始</h2>
        <p class="mt-2 text-muted-foreground">
          仓库的一级子目录会作为图片标签，根目录中的图片不会加入索引。
        </p>
      </div>
      <Button onClick={props.onCreate}>
        <Plus size={16} />
        创建仓库
      </Button>
    </Card>
  )
}

function RepositoryCard(props: { repo: RepoInfo }) {
  return (
    <a href={`/repo/${encodeURIComponent(props.repo.name)}`} class="group">
      <Card class="h-full p-5 transition group-hover:border-foreground/20 group-hover:shadow-sm">
        <div class="flex items-center gap-3">
          <div class="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <FolderOpen size={20} />
          </div>
          <div class="min-w-0">
            <h2 class="truncate text-base font-semibold">{props.repo.name}</h2>
            <p class="mt-1 truncate text-muted-foreground" title={props.repo.path}>
              {props.repo.path}
            </p>
          </div>
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-2">
          <span class="w-full text-muted-foreground tabular-nums">
            {props.repo.total_images.toLocaleString()} 张图片 · {props.repo.label_count} 个标签
          </span>
          <FeatureBadges info={props.repo} />
        </div>
      </Card>
    </a>
  )
}

export default function RepositoryListPage() {
  const repositories = useRepositories()
  const data = () => repositories.data
  function refresh(): void {
    void repositories.refetch()
  }
  const [createOpen, setCreateOpen] = createSignal(false)
  const totalImages = createMemo(() => data().reduce((sum, repo) => sum + repo.total_images, 0))

  function open(): void {
    setCreateOpen(true)
  }

  return (
    <>
      <div class="mb-4 flex flex-wrap items-center justify-end gap-2">
        <Button variant="secondary" size="icon" title="刷新仓库" onClick={refresh}>
          <RefreshCw size={16} />
        </Button>
        <Button onClick={open}>
          <Plus size={17} />
          创建仓库
        </Button>
      </div>
      <StatePanel onRetry={refresh}>
        <div class="mb-6 grid gap-4 sm:grid-cols-3">
          <Card class="p-5">
            <p class="text-muted-foreground">仓库总数</p>
            <p class="mt-2 text-2xl font-semibold tabular-nums">{data().length}</p>
          </Card>
          <Card class="p-5">
            <p class="text-muted-foreground">已建立索引的图片</p>
            <p class="mt-2 text-2xl font-semibold tabular-nums">{totalImages().toLocaleString()}</p>
          </Card>
          <Card class="p-5">
            <p class="text-muted-foreground">当前任务</p>
            <p class="mt-2 text-2xl font-semibold tabular-nums">{tasksStore.activeCount()}</p>
          </Card>
        </div>
        {data().length > 0 ? (
          <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap-4">
            <For each={data()} keyed={(repo) => repo.name}>
              {(repo) => <RepositoryCard repo={repo()} />}
            </For>
          </div>
        ) : (
          <EmptyRepositories onCreate={open} />
        )}
      </StatePanel>
      <CreateRepositoryDialog open={createOpen()} onOpenChange={setCreateOpen} />
    </>
  )
}
