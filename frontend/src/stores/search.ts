import { MutationObserver } from '@tanstack/solid-query'
import { createSignal, createStore } from 'solid-js'

import { queryClient } from '@/app/query'
import type { TaskRequest } from '@/shared/api/types'
import { tasksStore } from '@/stores/tasks'

const [params, updateParams] = createStore({
  repoName: '',
  path: '',
  topK: 10,
  skipUpdate: true,
})

function setParams(values: Partial<typeof params>): void {
  updateParams((draft) => {
    Object.assign(draft, values)
  })
}

// 搜索跨页面保留，页面卸载时不取消正在等待的任务。
const observer = new MutationObserver(queryClient, {
  mutationFn: (payload: Extract<TaskRequest, { kind: 'search' }>) =>
    tasksStore.submitAndWait(payload),
})
const [state, setState] = createSignal(observer.getCurrentResult())
observer.subscribe(setState)

function search(): void {
  if (observer.getCurrentResult().isPending || !params.repoName || !params.path) return
  void observer
    .mutate({
      kind: 'search',
      repo_name: params.repoName,
      path: params.path,
      top_k: params.topK,
      skip_update: params.skipUpdate,
    })
    .catch(() => undefined)
}

export const searchStore = {
  params,
  setParams,
  results: () => state().data?.result?.search_results ?? [],
  loading: () => state().isPending,
  error: () => state().error?.message,
  search,
}
