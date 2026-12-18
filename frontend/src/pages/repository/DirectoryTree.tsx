import { Folder, FolderOpen } from '@lucide/solid'
import type { JSX } from '@solidjs/web'

import type { DirectoryNode } from '@/shared/api/types'
import { type TreeModel, TreeView } from '@ui/TreeView'

interface DirectoryTreeProps {
  tree: TreeModel<DirectoryNode>
  selected: string
  onSelect: (key: string) => void
}

export function DirectoryTree(props: DirectoryTreeProps): JSX.Element {
  return (
    <TreeView tree={props.tree} value={props.selected} onValueChange={props.onSelect}>
      {(node, expanded) => (
        <>
          {expanded ? (
            <FolderOpen size={15} class="shrink-0" />
          ) : (
            <Folder
              size={15}
              class="shrink-0 text-muted-foreground group-aria-selected:text-foreground"
            />
          )}
          <span class="mx-2 w-0 min-w-10 flex-1 truncate">{node.label}</span>
          {node.count > 0 && (
            <span class="shrink-0 text-muted-foreground tabular-nums">{node.count}</span>
          )}
        </>
      )}
    </TreeView>
  )
}
