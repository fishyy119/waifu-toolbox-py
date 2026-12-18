import { QueryClientProvider } from '@tanstack/solid-query'
import { onSettled } from 'solid-js'

import { queryClient } from '@/app/query'
import { Router } from '@/app/router'
import { StatePanel } from '@/shared/components/StatePanel'
import { tasksStore } from '@/stores/tasks'
import { ToastHost } from '@ui/toast'

export function App() {
  onSettled(tasksStore.connect)

  return (
    <QueryClientProvider client={queryClient}>
      <StatePanel>
        <Router />
      </StatePanel>
      <ToastHost />
    </QueryClientProvider>
  )
}
