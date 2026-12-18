import { createEffect, createSignal } from 'solid-js'

import { Field } from '@/shared/components/Field'
import { PathPicker } from '@/shared/components/PathPicker'
import { useTaskMutation } from '@/stores/tasks'
import { Button } from '@ui/Button'
import { Checkbox } from '@ui/Checkbox'
import { Dialog } from '@ui/Dialog'
import { Input } from '@ui/Input'

interface CreateRepositoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateRepositoryDialog(props: CreateRepositoryDialogProps) {
  const { busy, error, reset, submitTask } = useTaskMutation()
  const [name, setName] = createSignal('')
  const [path, setPath] = createSignal('')
  const [ccip, setCcip] = createSignal(false)
  const [dreamsim, setDreamsim] = createSignal(false)

  createEffect(
    () => props.open,
    (open) => {
      if (open) reset()
    },
  )

  async function createRepo(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    const task = await submitTask({
      kind: 'repo.create',
      repo_name: name().trim(),
      path: path().trim(),
      ccip: ccip(),
      dreamsim: dreamsim(),
    })
    if (task) {
      props.onOpenChange(false)
      setName('')
      setPath('')
    }
  }

  return (
    <Dialog
      open={props.open}
      onOpenChange={props.onOpenChange}
      title="创建仓库"
      description="从已分类的图片文件夹创建仓库索引。"
    >
      <form class="mt-5 space-y-5" onSubmit={createRepo}>
        <Field label="仓库名称" hint="仅允许英文字母、数字和下划线">
          <Input
            value={name()}
            onValueChange={setName}
            required
            pattern="[A-Za-z0-9_]+"
            maxlength={100}
            placeholder="例如 characters"
          />
        </Field>
        <PathPicker value={path()} onValueChange={setPath} label="图片文件夹" />
        <div class="flex flex-wrap gap-5">
          <Checkbox checked={ccip()} onChange={setCcip}>
            提取 CCIP 特征
          </Checkbox>
          <Checkbox checked={dreamsim()} onChange={setDreamsim}>
            提取 DreamSim 特征
          </Checkbox>
        </div>
        {error() && <p class="text-destructive">{error()}</p>}
        <div class="flex justify-end gap-2">
          <Button variant="secondary" disabled={busy()} onClick={() => props.onOpenChange(false)}>
            取消
          </Button>
          <Button type="submit" disabled={busy()}>
            {busy() ? '提交中…' : '创建仓库'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
