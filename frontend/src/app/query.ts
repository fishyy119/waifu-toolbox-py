import { MutationCache, QueryClient } from '@tanstack/solid-query'

import { errorMessage } from '@/shared/api/http'
import { toast } from '@ui/toast'

// 后台任务的执行失败已由任务事件流统一提示。
export class TaskFailedError extends Error {}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 10_000, retry: false, networkMode: 'always' },
    mutations: { retry: false, networkMode: 'always' },
  },
  mutationCache: new MutationCache({
    onError: (error) => {
      if (!(error instanceof TaskFailedError)) toast.error(errorMessage(error))
    },
  }),
})
