import { QueryObserver, useMutation } from '@tanstack/solid-query'
import { createMemo, createSignal, TimeoutError, until } from 'solid-js'

import { queryClient, TaskFailedError } from '@/app/query'
import { taskApi } from '@/shared/api/client'
import { refreshRepositories, refreshRepository } from '@/shared/api/queries'
import type { TaskInfo, TaskRequest } from '@/shared/api/types'
import { toast } from '@ui/toast'

const [items, setItems] = createSignal<TaskInfo[]>([])
const [connected, setConnected] = createSignal(false)
const [error, setError] = createSignal('')

const activeCount = createMemo(
  () => items().filter((task) => ['pending', 'running'].includes(task.status)).length,
)
const running = createMemo(() => items().find((task) => task.status === 'running'))

const tasksKey = ['tasks'] as const
const submitting = new Map<Promise<TaskInfo>, TaskRequest>()
const requests = new Map<string, TaskRequest>()
let previous: Map<string, TaskInfo['status']> | undefined
let source: EventSource | undefined

const queue = new QueryObserver(queryClient, {
  queryKey: tasksKey,
  queryFn: ({ signal }) => {
    // SSE 断线时继续获取状态；浏览器会自动重连事件流，只有彻底关闭后才手动重建。
    if (source?.readyState === EventSource.CLOSED) source = subscribe()
    return taskApi.list(signal)
  },
  staleTime: 0,
  refetchInterval: 3000,
  refetchIntervalInBackground: true,
  refetchOnWindowFocus: false,
})

async function refreshAffectedRepositories(task: TaskInfo): Promise<void> {
  if (task.kind !== 'search' && (!task.kind.startsWith('repo.') || task.kind === 'repo.flatten'))
    return

  let request = requests.get(task.id)
  // 短任务的完成事件可能先于提交响应到达，仍需按任务 ID 匹配原请求。
  if (!request) {
    for (const [response, payload] of [...submitting]) {
      if (payload.kind === task.kind && (await response.catch(() => null))?.id === task.id) {
        request = payload
        break
      }
    }
  }
  if (request?.kind === 'search' && request.skip_update) return

  // 其他窗口的任务没有原请求，只能将全部仓库标为过期。
  const removed = task.kind === 'repo.delete' || task.kind === 'repo.rename'
  const name = request && 'repo_name' in request ? request.repo_name : undefined
  if (name || removed) refreshRepositories()
  refreshRepository(name, removed)
  if (request?.kind === 'repo.rename') refreshRepository(request.new_name)
}

function accept(tasks: TaskInfo[]): void {
  for (const task of tasks) {
    if (previous?.get(task.id) === task.status || !['completed', 'failed'].includes(task.status))
      continue
    if (!previous && !requests.has(task.id)) continue
    if (task.status === 'failed') toast.error(task.name, { description: task.error })
    else {
      toast.success(task.name, { description: task.result_text || '任务已完成' })
      void refreshAffectedRepositories(task)
    }
    requests.delete(task.id)
  }
  previous = new Map(tasks.map((task) => [task.id, task.status]))
  for (const id of requests.keys()) {
    if (!previous.has(id)) requests.delete(id)
  }
  setItems(tasks)
  setError('')
}

function publish(tasks: TaskInfo[]): void {
  // 轮询期间收到的事件快照更新，不能再用旧响应覆盖。
  void queryClient.cancelQueries({ queryKey: tasksKey })
  queryClient.setQueryData(tasksKey, tasks)
}

function subscribe(): EventSource {
  return taskApi.subscribe(publish, (online, invalid) => {
    setConnected(online)
    const enabled = !online
    if (queue.options.enabled !== enabled) queue.setOptions({ ...queue.options, enabled })
    if (invalid) setError('任务状态数据异常，正在重新获取')
  })
}

function connect(): () => void {
  source = subscribe()
  const unsubscribe = queue.subscribe((state) => {
    if (state.isError) setError('无法连接任务队列，正在重试')
    else if (state.isSuccess && !state.isFetching) accept(state.data)
  })
  return () => {
    source?.close()
    source = undefined
    unsubscribe()
    submitting.clear()
    requests.clear()
    previous = undefined
    setConnected(false)
  }
}

function refresh(): void {
  void queue.refetch()
}

async function submit(payload: TaskRequest): Promise<TaskInfo> {
  const response = taskApi.submit(payload)
  submitting.set(response, payload)
  const task = await response.finally(() => {
    submitting.delete(response)
  })
  const snapshot = queryClient.getQueryData<TaskInfo[]>(tasksKey) ?? []
  const existing = snapshot.find((item) => item.id === task.id)
  if (existing?.status === 'completed' || existing?.status === 'failed') return existing
  requests.set(task.id, payload)
  if (!existing) publish([task, ...snapshot])
  toast.info('任务已提交', { description: task.name })
  return task
}

async function submitAndWait(payload: TaskRequest): Promise<TaskInfo> {
  const { id } = await submit(payload)
  for (;;) {
    try {
      const task = await until(
        () => {
          const current = items().find((item) => item.id === id)
          if (!current && !previous?.has(id)) throw new Error('任务已被清除或服务已重启')
          return current?.status === 'completed' || current?.status === 'failed'
            ? current
            : undefined
        },
        { timeout: 60_000 },
      )
      if (task.status === 'failed') throw new TaskFailedError(task.error || '任务执行失败')
      return task
    } catch (cause) {
      if (!(cause instanceof TimeoutError)) throw cause
      // 长任务可继续等待，事件流静默时主动核对一次队列。
      await queue.refetch({ throwOnError: true, cancelRefetch: false })
    }
  }
}

async function clearCompleted(): Promise<void> {
  await taskApi.clearCompleted()
  await queue.refetch()
}

export function useTaskMutation() {
  const mutation = useMutation(() => ({
    mutationFn: (payload: TaskRequest) =>
      payload.kind === 'repo.rename' ||
      payload.kind === 'repo.path' ||
      payload.kind === 'repo.delete'
        ? submitAndWait(payload)
        : submit(payload),
  }))
  // 同一轮事件内也只允许提交一次，避免重复创建后台任务。
  let locked = false
  async function submitTask(payload: TaskRequest): Promise<TaskInfo | undefined> {
    if (locked) return
    locked = true
    try {
      return await mutation.mutate(payload)
    } catch {
      return undefined
    } finally {
      locked = false
    }
  }
  return {
    submitTask,
    busy: () => mutation.isPending,
    error: () => mutation.error?.message,
    reset: mutation.reset,
  }
}

export const tasksStore = {
  items,
  connected,
  error,
  activeCount,
  running,
  connect,
  refresh,
  submitAndWait,
  clearCompleted,
}
