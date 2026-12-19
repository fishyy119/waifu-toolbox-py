import { type Accessor, createMemo } from 'solid-js'

import type { DirectoryNode } from '@/shared/api/types'
import { preferencesStore } from '@/stores/preferences'
import { createTree } from '@ui/TreeView'

import { sortDirectories } from './sortDirectories'

const [selectedDirectories, saveDirectories] = preferencesStore.selectedDirectories

export function removeDirectorySelection(
  name: string,
  replacement?: { name: string; directory: string },
): void {
  const entries = Object.entries(selectedDirectories()).filter(([repo]) => repo !== name)
  if (replacement) entries.push([replacement.name, replacement.directory])
  saveDirectories(Object.fromEntries(entries))
}

export function useDirectorySelection(
  repoName: Accessor<string>,
  directories: Accessor<DirectoryNode[]>,
) {
  const tree = createMemo(() =>
    createTree<DirectoryNode>({
      root: {
        key: '',
        label: '',
        count: 0,
        children: sortDirectories(directories()),
      },
      getValue: (node) => node.key,
      isSelectable: (node) => node.count > 0,
    }),
  )
  const selected = createMemo(() => tree().resolveValue(selectedDirectories()[repoName()]) ?? '')

  function selectDirectory(directory: string): void {
    saveDirectories({ ...selectedDirectories(), [repoName()]: directory })
  }

  return { tree, selected, selectDirectory }
}
