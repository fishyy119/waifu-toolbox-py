import { api } from './http'
import {
  clearTasksSchema,
  imagePageSchema,
  parseResponse,
  pickedPathSchema,
  repoDetailSchema,
  repositoriesSchema,
  taskInfoSchema,
  tasksSchema,
} from './schemas'
import type {
  ClearTasksResult,
  ImagePage,
  RepoDetail,
  RepoInfo,
  TaskInfo,
  TaskRequest,
} from './types'

export const libraryApi = {
  list: async (signal?: AbortSignal): Promise<RepoInfo[]> =>
    parseResponse(repositoriesSchema, await api.get('/api/repos', signal)),
  detail: async (name: string, signal?: AbortSignal): Promise<RepoDetail> =>
    parseResponse(
      repoDetailSchema,
      await api.get(`/api/repos/${encodeURIComponent(name)}`, signal),
    ),
  images: async (
    name: string,
    directory: string,
    page: number,
    pageSize: number,
    signal?: AbortSignal,
  ): Promise<ImagePage> => {
    const params = new URLSearchParams({
      directory,
      page: String(page),
      page_size: String(pageSize),
    })
    return parseResponse(
      imagePageSchema,
      await api.get(`/api/repos/${encodeURIComponent(name)}/images?${params}`, signal),
    )
  },
}

export const taskApi = {
  subscribe: (
    onSnapshot: (tasks: TaskInfo[]) => void,
    onConnection: (connected: boolean, invalid?: boolean) => void,
  ): EventSource => {
    const source = new EventSource('/api/tasks/events')
    source.onopen = () => onConnection(true)
    source.onerror = () => onConnection(false)
    source.addEventListener('snapshot', (event: MessageEvent<string>) => {
      let tasks: TaskInfo[]
      try {
        tasks = parseResponse(tasksSchema, JSON.parse(event.data))
      } catch {
        onConnection(false, true)
        return
      }
      onSnapshot(tasks)
      onConnection(true)
    })
    return source
  },
  list: async (signal?: AbortSignal): Promise<TaskInfo[]> =>
    parseResponse(tasksSchema, await api.get('/api/tasks', signal)),
  submit: async (payload: TaskRequest): Promise<TaskInfo> =>
    parseResponse(taskInfoSchema, await api.post('/api/tasks', payload)),
  clearCompleted: async (): Promise<ClearTasksResult> =>
    parseResponse(clearTasksSchema, await api.delete('/api/tasks/completed')),
}

export const fileApi = {
  pick: async (
    mode: 'directory' | 'file',
    initialPath: string,
    signal: AbortSignal,
  ): Promise<string | null> => {
    try {
      const result = await api.post('/api/files/pick', { mode, initial_path: initialPath }, signal)
      return parseResponse(pickedPathSchema, result).path
    } catch (error) {
      if (signal.aborted) return null
      throw error
    }
  },
}
