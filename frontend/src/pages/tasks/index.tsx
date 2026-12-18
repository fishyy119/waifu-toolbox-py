import { LoaderCircle, RefreshCw, Trash2 } from '@lucide/solid'
import { useMutation } from '@tanstack/solid-query'
import { For } from 'solid-js'

import { queryClient } from '@/app/query'
import type { TaskInfo } from '@/shared/api/types'
import { tasksStore } from '@/stores/tasks'
import { Button } from '@ui/Button'
import { Card } from '@ui/Card'
import { cn } from '@ui/cn'
import { Progress, progressPercent } from '@ui/Progress'

const statusLabels = {
  pending: '等待中',
  running: '运行中',
  completed: '已完成',
  failed: '失败',
}

interface TaskProps {
  task: TaskInfo
}

function TaskProgress(props: TaskProps) {
  return (
    <div class="space-y-2">
      <div class="flex justify-between gap-3 wrap-anywhere text-muted-foreground">
        <span>{props.task.progress_desc || '处理中'}</span>
        <span class="shrink-0 tabular-nums">
          {Math.round(progressPercent(props.task.progress))}%
        </span>
      </div>
      <Progress value={props.task.progress} />
      {props.task.progress_text && (
        <p class="break-all text-muted-foreground">{props.task.progress_text}</p>
      )}
    </div>
  )
}

function TaskResult(props: TaskProps) {
  const outputPath = () => props.task.result?.output_path
  const details = () => props.task.result?.details ?? []
  return (
    <>
      <p class="whitespace-pre-wrap text-secondary-foreground dark:text-secondary">
        {props.task.result_text || '任务已完成'}
      </p>
      {outputPath() && <p class="break-all text-muted-foreground">输出目录：{outputPath()}</p>}
      {details().length > 0 && (
        <ul class="max-h-64 space-y-1 overflow-auto rounded-lg bg-muted p-3 leading-5 text-muted-foreground">
          <For each={details()}>{(line) => <li class="break-all">{line}</li>}</For>
        </ul>
      )}
    </>
  )
}

function TaskCard(props: TaskProps) {
  const status = () => props.task.status
  return (
    <Card class="space-y-4 p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <h2 class="flex items-center gap-2 text-base font-semibold wrap-anywhere">
            {status() === 'running' && (
              <LoaderCircle size={15} class="shrink-0 animate-spin text-primary" />
            )}
            {props.task.name}
          </h2>
          <p class="mt-1.5 text-muted-foreground">
            {new Date(props.task.created_at).toLocaleString()}
          </p>
        </div>
        <span
          class={cn(
            'rounded-md px-2 py-1 font-medium',
            {
              pending: 'bg-muted text-muted-foreground',
              running: 'bg-accent text-accent-foreground',
              completed: 'bg-secondary text-secondary-foreground',
              failed: 'bg-destructive/10 text-destructive',
            }[status()],
          )}
        >
          {statusLabels[status()]}
        </span>
      </div>
      {status() === 'running' && <TaskProgress task={props.task} />}
      {status() === 'pending' && (
        <p class="text-muted-foreground">已加入队列，等待前面的任务完成。</p>
      )}
      {status() === 'failed' && (
        <p class="wrap-anywhere whitespace-pre-wrap text-destructive">{props.task.error}</p>
      )}
      {status() === 'completed' && <TaskResult task={props.task} />}
    </Card>
  )
}

export default function TasksPage() {
  const mutationKey = ['tasks', 'clearCompleted']
  const clear = useMutation(() => ({ mutationKey, mutationFn: tasksStore.clearCompleted }))
  function clearCompleted(): void {
    if (!queryClient.isMutating({ mutationKey })) void clear.mutate()
  }
  const clearable = () =>
    tasksStore.items().some((task) => ['completed', 'failed'].includes(task.status))
  return (
    <>
      <div class="mb-4 flex flex-wrap items-center justify-end gap-2">
        <Button variant="secondary" size="icon" title="刷新任务" onClick={tasksStore.refresh}>
          <RefreshCw size={16} />
        </Button>
        <Button
          variant="secondary"
          disabled={clear.isPending || !clearable()}
          onClick={clearCompleted}
        >
          <Trash2 size={16} />
          清除已完成
        </Button>
      </div>
      {tasksStore.error() && <p class="mb-4 text-destructive">{tasksStore.error()}</p>}
      <div class="space-y-3">
        <For
          each={tasksStore.items()}
          keyed={(task) => task.id}
          fallback={
            <Card class="border-dashed p-12 text-center text-muted-foreground">
              暂无任务。创建仓库或提交图片处理操作后，任务会显示在这里。
            </Card>
          }
        >
          {(task) => <TaskCard task={task()} />}
        </For>
      </div>
    </>
  )
}
