import type { DirectoryNode } from '@/shared/api/types'

const collator = new Intl.Collator(undefined, { numeric: true, caseFirst: 'upper' })

// 按首字符分组，组内再按浏览器的区域设置排序。
function directoryGroup(label: string): number {
  if (/^\p{Script=Common}/u.test(label)) return 0
  if (/^\p{Script=Latin}/u.test(label)) return 1
  if (/^\p{Script=Han}/u.test(label)) return 2
  return 3
}

function compareDirectories(a: DirectoryNode, b: DirectoryNode): number {
  const order =
    directoryGroup(a.label) - directoryGroup(b.label) || collator.compare(a.label, b.label)
  if (order || a.label === b.label) return order
  // 数字等值时（如 01 和 1）按原名打破平局，避免刷新后顺序变化。
  return a.label < b.label ? -1 : 1
}

export function sortDirectories(nodes: readonly DirectoryNode[]): DirectoryNode[] {
  return nodes
    .map((node) =>
      node.children.length ? { ...node, children: sortDirectories(node.children) } : node,
    )
    .sort(compareDirectories)
}
