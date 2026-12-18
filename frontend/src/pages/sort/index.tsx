import { createSignal } from 'solid-js'

import { PathPicker } from '@/shared/components/PathPicker'
import { TaskSubmit } from '@/shared/components/TaskSubmit'
import { useTaskMutation } from '@/stores/tasks'
import { Card } from '@ui/Card'
import { Checkbox } from '@ui/Checkbox'

export default function SortPage() {
  const { busy, error, submitTask } = useTaskMutation()
  const [path, setPath] = createSignal('')
  const [avoidSorted, setAvoidSorted] = createSignal(true)

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    await submitTask({ kind: 'sort', path: path(), avoid_sorted: avoidSorted() })
  }
  return (
    <Card class="p-5 sm:p-6">
      <form class="space-y-6" onSubmit={submit}>
        <PathPicker value={path()} onValueChange={setPath} label="图片文件夹" />
        <Checkbox checked={avoidSorted()} onChange={setAvoidSorted}>
          跳过已排序目录
        </Checkbox>
        <div class="space-y-2 rounded-xl bg-muted p-4 leading-6 text-muted-foreground">
          <p>每个包含图片的目录分别排序，并将图片重命名为目录名前缀和连续编号。</p>
          <p>存在 .nosort 文件的目录会被忽略；子目录仍会分别处理。</p>
        </div>
        <TaskSubmit busy={busy()} error={error()} disabled={!path()}>
          开始排序
        </TaskSubmit>
      </form>
    </Card>
  )
}
