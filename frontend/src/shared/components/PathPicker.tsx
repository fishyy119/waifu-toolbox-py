import { FolderOpen, LoaderCircle } from '@lucide/solid'
import { useMutation } from '@tanstack/solid-query'
import { onCleanup } from 'solid-js'

import { fileApi } from '@/shared/api/client'
import { Button } from '@ui/Button'
import { Input } from '@ui/Input'

import { Field } from './Field'

interface PathPickerProps {
  label: string
  mode?: 'directory' | 'file'
  value: string
  onValueChange: (value: string) => void
}

export function PathPicker(props: PathPickerProps) {
  const controller = new AbortController()
  onCleanup(() => controller.abort())

  const mode = () => props.mode ?? 'directory'
  const picker = useMutation(() => ({
    mutationFn: () => fileApi.pick(mode(), props.value, controller.signal),
    onSuccess: (path) => {
      if (path && !controller.signal.aborted) props.onValueChange(path)
    },
  }))

  return (
    <Field label={props.label}>
      <div class="flex min-w-0 gap-2">
        <Input
          value={props.value}
          onValueChange={props.onValueChange}
          disabled={picker.isPending}
          placeholder={mode() === 'directory' ? '输入文件夹路径' : '输入图片路径'}
        />
        <Button
          variant="secondary"
          title={mode() === 'directory' ? '在服务端选择文件夹' : '在服务端选择图片'}
          disabled={picker.isPending}
          onClick={() => void picker.mutate()}
        >
          {picker.isPending ? (
            <LoaderCircle class="animate-spin" size={17} />
          ) : (
            <FolderOpen size={17} />
          )}
          <span class="hidden sm:inline">{picker.isPending ? '选择中…' : '浏览'}</span>
        </Button>
      </div>
    </Field>
  )
}
