import { createSignal } from 'solid-js'

import type { RepoInfo } from '@/shared/api/types'
import { Field } from '@/shared/components/Field'
import { PathPicker } from '@/shared/components/PathPicker'
import { Button } from '@ui/Button'
import { Dialog } from '@ui/Dialog'
import { Input } from '@ui/Input'

const dialogTitles = {
  rename: '重命名仓库',
  path: '修改仓库路径',
  delete: '删除仓库',
}

export type RepositoryOperation = keyof typeof dialogTitles

interface RepositoryDialogProps {
  info: RepoInfo
  operation: RepositoryOperation | null
  busy: boolean
  error: string | undefined
  onClose: () => void
  onConfirm: (operation: RepositoryOperation, value: string) => Promise<void>
}

export function RepositoryDialog(props: RepositoryDialogProps) {
  const [value, setValue] = createSignal(() => {
    if (props.operation === 'rename') return props.info.name
    if (props.operation === 'path') return props.info.path
    return ''
  })
  const confirmDisabled = () =>
    props.busy ||
    (props.operation === 'delete' && value() !== props.info.name) ||
    (props.operation === 'rename' && value().trim() === props.info.name)

  async function confirm(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    if (!props.operation || confirmDisabled()) return
    await props.onConfirm(props.operation, value())
  }

  return (
    <Dialog
      open={props.operation !== null}
      onOpenChange={(open) => {
        if (!open) props.onClose()
      }}
      title={props.operation ? dialogTitles[props.operation] : ''}
      description={
        props.operation === 'delete' ? '仅删除仓库索引和关联图片记录，磁盘上的原始文件会保留。' : ''
      }
    >
      <form class="mt-5 space-y-5" onSubmit={confirm}>
        {props.operation === 'rename' && (
          <Field label="新名称">
            <Input
              value={value()}
              onValueChange={setValue}
              required
              pattern="[A-Za-z0-9_]+"
              maxlength={100}
            />
          </Field>
        )}
        {props.operation === 'path' && (
          <PathPicker value={value()} onValueChange={setValue} label="新路径" />
        )}
        {props.operation === 'delete' && (
          <Field label={`输入仓库名称以确认：${props.info.name}`}>
            <Input value={value()} onValueChange={setValue} required autocomplete="off" />
          </Field>
        )}
        {props.error && <p class="text-destructive">{props.error}</p>}
        <div class="flex justify-end gap-2">
          <Button variant="secondary" disabled={props.busy} onClick={props.onClose}>
            取消
          </Button>
          <Button
            type="submit"
            variant={props.operation === 'delete' ? 'danger' : 'primary'}
            disabled={confirmDisabled()}
          >
            {props.busy ? '处理中…' : props.operation === 'delete' ? '删除仓库' : '确认'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
