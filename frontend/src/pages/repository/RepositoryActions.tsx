import {
  BrushCleaning,
  CopyMinus,
  Ellipsis,
  FolderInput,
  Layers,
  Pencil,
  RefreshCw,
  Trash2,
} from '@lucide/solid'
import { useNavigate } from '@solidjs/router'
import { createSignal } from 'solid-js'

import type { RepoInfo } from '@/shared/api/types'
import { useTaskMutation } from '@/stores/tasks'
import { Button } from '@ui/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@ui/DropdownMenu'
import { Select } from '@ui/Select'

import { RepositoryDialog, type RepositoryOperation } from './RepositoryDialog'
import { removeDirectorySelection } from './useDirectorySelection'

const updateOptions = [
  { value: 'index', label: '仅同步索引' },
  { value: 'ccip', label: '同步 + CCIP' },
  { value: 'dreamsim', label: '同步 + DreamSim' },
  { value: 'all', label: '同步 + 全部特征' },
]

interface RepositoryActionsProps {
  info: RepoInfo
  directory: string
  onRefresh: () => void
}

export function RepositoryActions(props: RepositoryActionsProps) {
  const navigate = useNavigate()
  const { busy, error, reset, submitTask } = useTaskMutation()
  const [updateMode, setUpdateMode] = createSignal('index')
  const [dialog, setDialog] = createSignal<RepositoryOperation | null>(null)

  // 菜单关闭时会把焦点还给触发按钮，等它归还焦点后再打开弹窗。
  let pendingDialog: RepositoryOperation | undefined
  function openPendingDialog(): void {
    if (!pendingDialog) return
    const operation = pendingDialog
    pendingDialog = undefined
    queueMicrotask(() => {
      reset()
      setDialog(operation)
    })
  }

  async function enqueue(
    kind: 'repo.update' | 'repo.purge' | 'repo.deduplicate' | 'repo.flatten',
  ): Promise<void> {
    await submitTask(
      kind === 'repo.update'
        ? {
            kind,
            repo_name: props.info.name,
            ccip: ['ccip', 'all'].includes(updateMode()),
            dreamsim: ['dreamsim', 'all'].includes(updateMode()),
          }
        : { kind, repo_name: props.info.name },
    )
  }

  async function confirm(operation: RepositoryOperation, value: string): Promise<void> {
    const name = props.info.name
    const directory = props.directory
    const payload =
      operation === 'rename'
        ? { kind: 'repo.rename' as const, repo_name: name, new_name: value.trim() }
        : operation === 'path'
          ? { kind: 'repo.path' as const, repo_name: name, path: value.trim() }
          : { kind: 'repo.delete' as const, repo_name: name, confirmation: value }
    const completed = await submitTask(payload)
    if (!completed) return
    setDialog(null)
    if (payload.kind === 'repo.path') return
    if (payload.kind === 'repo.rename') {
      removeDirectorySelection(name, { name: payload.new_name, directory })
      navigate(`/repo/${encodeURIComponent(payload.new_name)}`)
    } else {
      removeDirectorySelection(name)
      navigate('/')
    }
  }

  return (
    <>
      <div class="flex min-w-0 items-center text-muted-foreground @max-xs:-mr-1 @xl:col-start-2 @xl:row-start-1 @max-xs:[&>button]:w-8">
        <div class="mr-1 grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] @max-xs:mr-0 @xl:mr-3 @xl:grid-cols-[10.5rem_auto]">
          <Select
            value={updateMode()}
            onValueChange={setUpdateMode}
            options={updateOptions}
            disabled={busy()}
            class="min-w-0 gap-1 rounded-r-none border-r-0 px-2 sm:gap-2 sm:px-3 @max-xs:gap-0.5 @max-xs:pr-1"
          />
          <Button
            class="rounded-l-none px-2 sm:px-3.5 @max-xs:px-1.5"
            disabled={busy()}
            onClick={() => enqueue('repo.update')}
          >
            <span>
              更新<span class="@max-xs:sr-only">仓库</span>
            </span>
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon"
          title="刷新仓库"
          disabled={busy()}
          onClick={props.onRefresh}
        >
          <RefreshCw size={16} />
        </Button>
        <DropdownMenu placement="bottom-end">
          <DropdownMenuTrigger variant="ghost" size="icon" title="更多操作" disabled={busy()}>
            <Ellipsis size={19} />
          </DropdownMenuTrigger>
          <DropdownMenuContent onCloseAutoFocus={openPendingDialog}>
            <DropdownMenuItem
              title="移除磁盘上已不存在的图片索引"
              onSelect={() => enqueue('repo.purge')}
            >
              <BrushCleaning size={16} />
              清理失效
            </DropdownMenuItem>
            <DropdownMenuItem
              title="基于文件哈希删除重复图片"
              onSelect={() => enqueue('repo.deduplicate')}
            >
              <CopyMinus size={16} />
              去重
            </DropdownMenuItem>
            <DropdownMenuItem
              title="将各类别的子目录展平，输出目录会先清空"
              onSelect={() => enqueue('repo.flatten')}
            >
              <Layers size={16} />
              扁平化
            </DropdownMenuItem>
            <hr class="my-1" />
            <DropdownMenuItem
              onSelect={() => {
                pendingDialog = 'rename'
              }}
            >
              <Pencil size={16} />
              重命名
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                pendingDialog = 'path'
              }}
            >
              <FolderInput size={16} />
              修改路径
            </DropdownMenuItem>
            <hr class="my-1" />
            <DropdownMenuItem
              variant="danger"
              onSelect={() => {
                pendingDialog = 'delete'
              }}
            >
              <Trash2 size={16} />
              删除仓库
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <RepositoryDialog
        info={props.info}
        operation={dialog()}
        busy={busy()}
        error={error()}
        onClose={() => setDialog(null)}
        onConfirm={confirm}
      />
    </>
  )
}
