import { createSignal } from 'solid-js'

import { Field } from '@/shared/components/Field'
import { PathPicker } from '@/shared/components/PathPicker'
import { TaskSubmit } from '@/shared/components/TaskSubmit'
import { useTaskMutation } from '@/stores/tasks'
import { Card } from '@ui/Card'
import { Checkbox } from '@ui/Checkbox'
import { Select } from '@ui/Select'

const formats = ['bmp', 'jpg', 'jpeg', 'png'].map((value) => ({
  value,
  label: value.toUpperCase(),
}))

export default function ConvertPage() {
  const { busy, error, submitTask } = useTaskMutation()
  const [path, setPath] = createSignal('')
  const [sourceFormat, setSourceFormat] = createSignal('bmp')
  const [replace, setReplace] = createSignal(false)

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    await submitTask({
      kind: 'convert',
      path: path(),
      source_format: sourceFormat(),
      replace: replace(),
    })
  }

  return (
    <Card class="p-5 sm:p-6">
      <form class="space-y-6" onSubmit={submit}>
        <div class="grid gap-6 md:grid-cols-2">
          <PathPicker value={path()} onValueChange={setPath} label="图片文件夹" />
          <Field label="源格式">
            <Select value={sourceFormat()} onValueChange={setSourceFormat} options={formats} />
          </Field>
        </div>
        <Checkbox checked={replace()} onChange={setReplace}>
          转换成功后删除原文件
        </Checkbox>
        <p class="rounded-xl bg-muted p-4 leading-6 text-muted-foreground">
          输出文件使用相同文件名和 .webp
          扩展名，保存在原图片所在目录。转换失败的文件会保留，并在任务结果中记录。
        </p>
        <TaskSubmit busy={busy()} error={error()} disabled={!path()}>
          开始转换
        </TaskSubmit>
      </form>
    </Card>
  )
}
