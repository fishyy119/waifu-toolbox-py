import { useQuery } from '@tanstack/solid-query'
import { type Accessor, createEffect, createMemo } from 'solid-js'

import { queryClient } from '@/app/query'
import { libraryApi } from '@/shared/api/client'

const repositoriesKey = ['repos'] as const
const repositoryKey = (name: string) => [...repositoriesKey, name] as const

export function useRepositories() {
  return useQuery(() => ({
    queryKey: repositoriesKey,
    queryFn: ({ signal }) => libraryApi.list(signal),
  }))
}

export function useRepositoryDetail(name: Accessor<string>) {
  return useQuery(() => {
    const repo = name()
    return {
      queryKey: repositoryKey(repo),
      queryFn: ({ signal }) => libraryApi.detail(repo, signal),
    }
  })
}

export function useImages(
  name: Accessor<string>,
  directory: Accessor<string>,
  page: Accessor<number>,
  pageSize: Accessor<number>,
) {
  return useQuery(() => {
    const repo = name()
    const folder = directory()
    const current = page()
    const size = pageSize()
    return {
      queryKey: [...repositoryKey(repo), 'images', folder, current, size],
      queryFn: ({ signal }) => libraryApi.images(repo, folder, current, size, signal),
      enabled: Boolean(folder),
    }
  })
}

export function refreshRepositories(): void {
  void queryClient.invalidateQueries({ queryKey: repositoriesKey, exact: true })
}

export function refreshRepository(name?: string, removed = false): void {
  // 重命名或删除后，旧地址已失效，跳转前不能再请求它。
  void queryClient.invalidateQueries({
    queryKey: name ? repositoryKey(name) : repositoriesKey,
    refetchType: removed ? 'none' : 'active',
  })
}

export function useRepositoryOptions(current: Accessor<string>, select: (name: string) => void) {
  const repositories = useRepositories()
  const options = createMemo(() =>
    repositories.data.map((repo) => ({ value: repo.name, label: repo.name })),
  )
  createEffect(options, {
    effect: (repos) => {
      const name = current()
      if (!repos.some((repo) => repo.value === name)) select(repos[0]?.value ?? '')
    },
    error: () => {
      select('')
    },
  })
  return options
}

function repoUrl(name: string): string {
  return `/api/repos/${encodeURIComponent(name)}`
}

export function repoImageUrl(name: string, relativePath: string): string {
  return `${repoUrl(name)}/image?${new URLSearchParams({ relative_path: relativePath })}`
}

export function fileImageUrl(path: string): string {
  return `/api/files/image?${new URLSearchParams({ path })}`
}
